import { BoxGeometry, BufferGeometry, Color, CylinderGeometry, ConeGeometry, Euler, Float32BufferAttribute, Matrix4, Quaternion, RingGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { BLOCK, type Box, type CityLayout, type Lot, type LotId } from "@/lib/city/layout";
import { goalMouth } from "@/lib/city/ball";
import { CITY } from "./palette";

/**
 * Builds the static city as ONE vertex-coloured geometry (one draw call, one
 * shadow caster) plus the instance data for windows, tree canopies and lamp
 * heads. Everything stands on the blocks, whose top is GROUND.
 */

export const GROUND = 0.12;
export const BILLBOARD_YAW = Math.PI / 4;

type V3 = [number, number, number];

export type WindowSpec = { pos: V3; rotY: number; w: number; h: number; warm: boolean };
export type BuiltCity = {
  geometry: BufferGeometry;
  windows: WindowSpec[];
  /** Window index range [start, end) of each business and the IA-ZR building. */
  ranges: Record<LotId, [number, number]>;
  trees: { x: number; z: number; s: number }[];
  lamps: V3[];
  /** Centre of the IA-ZR billboard screen (already offset in front of its frame). */
  billboard: V3;
};

const UNIT_BOX = new BoxGeometry(1, 1, 1);
const UNIT_CYL = new CylinderGeometry(1, 1, 1, 10);
const UNIT_CONE = new ConeGeometry(1, 1, 12);

/** A gable roof: ridge along x, base on y = 0 spanning z ∈ [-0.5, 0.5], ridge at y = 1. */
function gable(): BufferGeometry {
  const a = [-0.5, 0, -0.5], b = [0.5, 0, -0.5], c = [0.5, 0, 0.5], d = [-0.5, 0, 0.5], e = [-0.5, 1, 0], f = [0.5, 1, 0];
  const tris = [d, c, f, d, f, e, b, a, e, b, e, f, a, d, e, c, b, f];
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(tris.flat(), 3));
  g.computeVertexNormals();
  return g;
}
const GABLE = gable();

class Batch {
  private parts: BufferGeometry[] = [];

  add(src: BufferGeometry, color: string, pos: V3, rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]): void {
    const g = src.index ? src.toNonIndexed() : src.clone();
    if (g.getAttribute("uv")) g.deleteAttribute("uv");
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    g.applyMatrix4(new Matrix4().compose(new Vector3(...pos), new Quaternion().setFromEuler(new Euler(...rot)), new Vector3(...scale)));
    const c = new Color(color);
    const n = g.getAttribute("position").count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) {
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new Float32BufferAttribute(colors, 3));
    this.parts.push(g);
  }

  box(w: number, h: number, d: number, color: string, pos: V3, rotY = 0): void {
    this.add(UNIT_BOX, color, pos, [0, rotY, 0], [w, h, d]);
  }

  cylinder(r: number, h: number, color: string, pos: V3, rot: V3 = [0, 0, 0]): void {
    this.add(UNIT_CYL, color, pos, rot, [r, h, r]);
  }

  build(): BufferGeometry {
    const merged = mergeGeometries(this.parts, false);
    this.parts.forEach((p) => p.dispose());
    this.parts = [];
    if (!merged) throw new Error("city: geometry merge failed");
    return merged;
  }
}

const mix = (a: string, b: string, t: number) => `#${new Color(a).lerp(new Color(b), t).getHexString()}`;

/** A grid of windows on the two faces the camera sees (+z and +x). */
function facade(out: WindowSpec[], lot: { x: number; z: number; w: number; d: number }, base: number, h: number, floors: number, cols: number, warmShare: number, rand: () => number, sideCols = cols): void {
  const fh = h / floors;
  const ww = Math.min(0.46, (lot.w / cols) * 0.46);
  const wh = Math.min(0.52, fh * 0.48);
  for (let f = 0; f < floors; f += 1) {
    const y = base + (f + 0.55) * fh;
    for (let c = 0; c < cols; c += 1)
      out.push({ pos: [lot.x - lot.w / 2 + (c + 0.5) * (lot.w / cols), y, lot.z + lot.d / 2 + 0.012], rotY: 0, w: ww, h: wh, warm: rand() < warmShare });
    const sw = Math.min(0.46, (lot.d / sideCols) * 0.46);
    for (let c = 0; c < sideCols; c += 1)
      out.push({ pos: [lot.x + lot.w / 2 + 0.012, y, lot.z + lot.d / 2 - (c + 0.5) * (lot.d / sideCols)], rotY: Math.PI / 2, w: sw, h: wh, warm: rand() < warmShare });
  }
}

function filler(batch: Batch, windows: WindowSpec[], b: Box, rand: () => number): void {
  const wall = mix(CITY.wall, CITY.wallAlt, b.tint);
  batch.box(b.w, b.h, b.d, wall, [b.x, GROUND + b.h / 2, b.z]);
  if (b.roof === "gable") batch.add(GABLE, CITY.roof, [b.x, GROUND + b.h, b.z], [0, 0, 0], [b.w + 0.12, Math.min(0.9, b.w * 0.35), b.d + 0.12]);
  else batch.box(b.w + 0.08, 0.08, b.d + 0.08, CITY.roof, [b.x, GROUND + b.h + 0.04, b.z]);
  const floors = Math.max(1, Math.round(b.h / 0.9));
  facade(windows, b, GROUND, b.h, floors, Math.max(1, Math.round(b.w / 0.9)), 0.28, rand, Math.max(1, Math.round(b.d / 0.9)));
}

/** The five businesses and the IA-ZR building, each with a silhouette of its trade. */
function business(batch: Batch, windows: WindowSpec[], lot: Lot, rand: () => number): V3 | null {
  const { x, z, w, d, height: h } = lot;
  const top = GROUND + h;
  const front = z + d / 2;
  const body = (bh = h) => batch.box(w, bh, d, CITY.wall, [x, GROUND + bh / 2, z]);
  const slab = (y = top) => batch.box(w + 0.1, 0.1, d + 0.1, CITY.roof, [x, y + 0.05, z]);
  switch (lot.id) {
    case "tienda": {
      body();
      slab();
      // Striped awning over the shop front and the sign above it.
      for (let i = 0; i < 7; i += 1)
        batch.add(UNIT_BOX, i % 2 ? CITY.detail : CITY.cream, [x - w * 0.42 + (i + 0.5) * ((w * 0.84) / 7), GROUND + h * 0.66, front + 0.36], [0.42, 0, 0], [(w * 0.84) / 7, 0.05, 0.8]);
      batch.box(w * 0.56, 0.34, 0.07, CITY.detail, [x, top + 0.26, front - 0.12]);
      batch.box(0.55, 0.95, 0.04, CITY.detail, [x, GROUND + 0.475, front + 0.02]);
      batch.box(0.34, 0.3, 0.34, CITY.cream, [x - w / 2 + 0.45, GROUND + 0.15, front + 0.5]);
      batch.box(0.3, 0.26, 0.3, CITY.wallAlt, [x - w / 2 + 0.85, GROUND + 0.13, front + 0.55]);
      windows.push(
        { pos: [x - w * 0.27, GROUND + 0.62, front + 0.012], rotY: 0, w: 1.2, h: 0.72, warm: false },
        { pos: [x + w * 0.27, GROUND + 0.62, front + 0.012], rotY: 0, w: 1.2, h: 0.72, warm: false },
        { pos: [x + w / 2 + 0.012, GROUND + 0.85, z + d * 0.22], rotY: Math.PI / 2, w: 0.5, h: 0.5, warm: false },
        { pos: [x + w / 2 + 0.012, GROUND + 0.85, z - d * 0.22], rotY: Math.PI / 2, w: 0.5, h: 0.5, warm: false }
      );
      return null;
    }
    case "restaurante": {
      body();
      slab();
      batch.box(w * 0.7, 0.3, 0.07, CITY.detail, [x, GROUND + h * 0.56, front + 0.04]);
      // Terrace: three tables under umbrellas on the sidewalk.
      for (let i = -1; i <= 1; i += 1) {
        const tx = x + i * 1.35;
        const tz = front + 0.62;
        batch.cylinder(0.03, 0.34, CITY.detail, [tx, GROUND + 0.17, tz]);
        batch.cylinder(0.22, 0.03, CITY.cream, [tx, GROUND + 0.35, tz]);
        batch.cylinder(0.015, 0.75, CITY.detail, [tx, GROUND + 0.55, tz]);
        batch.add(UNIT_CONE, CITY.wallAlt, [tx, GROUND + 0.98, tz], [0, 0, 0], [0.48, 0.22, 0.48]);
      }
      facade(windows, { x, z, w, d }, GROUND, h, 2, 3, 0, rand, 2);
      return null;
    }
    case "clinica": {
      body();
      slab();
      for (const y of [1.3, 2.6]) batch.box(w + 0.08, 0.06, d + 0.08, CITY.wallAlt, [x, GROUND + y, z]);
      batch.box(1.5, 0.08, 0.7, CITY.detail, [x, GROUND + 1.0, front + 0.35]);
      // A plain cross sign (graphite: turquoise is reserved for digital).
      batch.box(0.56, 0.16, 0.06, CITY.detail, [x + w * 0.3, top - 0.45, front + 0.03]);
      batch.box(0.16, 0.56, 0.06, CITY.detail, [x + w * 0.3, top - 0.45, front + 0.03]);
      facade(windows, { x, z, w, d }, GROUND, h, 3, 4, 0, rand, 3);
      return null;
    }
    case "taller": {
      const shed = 1.8;
      body(shed);
      // Sawtooth roof: three slopes with dark glazing strips.
      for (let i = 0; i < 3; i += 1) {
        const tx = x - w / 2 + (i + 0.5) * (w / 3);
        batch.add(UNIT_BOX, CITY.roof, [tx, GROUND + shed + 0.28, z], [0, 0, -0.42], [w / 3 + 0.12, 0.07, d]);
        batch.box(0.06, 0.5, d, CITY.window, [tx + w / 6 - 0.04, GROUND + shed + 0.26, z]);
      }
      batch.box(1.7, 1.25, 0.05, CITY.detail, [x - w * 0.12, GROUND + 0.625, front + 0.02]);
      batch.cylinder(0.16, 1.5, CITY.detail, [x - w / 2 + 0.5, GROUND + shed + 0.75, z - d / 2 + 0.5]);
      windows.push(
        { pos: [x + w * 0.3, GROUND + 1.05, front + 0.012], rotY: 0, w: 0.7, h: 0.5, warm: false },
        ...[-0.3, 0, 0.3].map((k) => ({ pos: [x + w / 2 + 0.012, GROUND + 1.05, z + d * k] as V3, rotY: Math.PI / 2, w: 0.6, h: 0.5, warm: false }))
      );
      return null;
    }
    case "oficina": {
      body();
      slab();
      for (let i = 0; i <= 3; i += 1) {
        batch.box(0.07, h, 0.12, CITY.wallAlt, [x - w / 2 + (i * w) / 3, GROUND + h / 2, front + 0.06]);
        batch.box(0.12, h, 0.07, CITY.wallAlt, [x + w / 2 + 0.06, GROUND + h / 2, z + d / 2 - (i * d) / 3]);
      }
      batch.box(0.8, 0.4, 0.6, CITY.wallAlt, [x - 0.6, top + 0.3, z - 0.4]);
      batch.cylinder(0.02, 0.9, CITY.detail, [x + 0.9, top + 0.55, z - 0.9]);
      batch.box(1.3, 0.07, 0.6, CITY.detail, [x, GROUND + 0.95, front + 0.3]);
      facade(windows, { x, z, w, d }, GROUND + 1.0, h - 1.1, 6, 3, 0, rand, 3);
      return null;
    }
    case "hq": {
      batch.box(w + 0.04, 0.9, d + 0.04, CITY.detail, [x, GROUND + 0.45, z]);
      batch.box(w, h - 0.9, d, CITY.wall, [x, GROUND + 0.9 + (h - 0.9) / 2, z]);
      slab();
      batch.cylinder(0.55, 0.05, CITY.detail, [x - 0.8, top + 0.125, z - 0.8]);
      // Billboard on two posts, facing the camera's side of the city.
      const by = top + 1.0 + 1.0;
      const nx = Math.sin(BILLBOARD_YAW);
      const nz = Math.cos(BILLBOARD_YAW);
      for (const s of [-1, 1]) batch.cylinder(0.05, 1.1, CITY.detail, [x + s * 1.2 * nz, top + 0.6, z - s * 1.2 * nx]);
      batch.box(3.7, 2.0, 0.12, CITY.detail, [x, by, z], BILLBOARD_YAW);
      facade(windows, { x, z, w, d }, GROUND + 0.9, h - 1.0, 4, 3, 0.2, rand, 3);
      return [x + nx * 0.075, by, z + nz * 0.075];
    }
  }
}

export function buildCity(layout: CityLayout, seed = 11): BuiltCity {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const batch = new Batch();
  const windows: WindowSpec[] = [];
  const size = layout.plate * 2 + 0.6;

  // The plate: street surface over a dark slab, raised blocks, lane dashes.
  batch.box(size, 0.02, size, CITY.plateTop, [0, -0.01, 0]);
  batch.box(size, 0.48, size, CITY.plateSide, [0, -0.26, 0]);
  for (const b of layout.blocks) batch.box(b.w, GROUND, b.d, CITY.lot, [b.x, GROUND / 2, b.z]);
  const avenue = (BLOCK + layout.street) / 2;
  for (let t = -layout.plate + 0.6; t < layout.plate - 0.4; t += 1.2) {
    if (Math.abs(Math.abs(t) - avenue) < layout.street * 0.75) continue;
    for (const s of [-1, 1]) {
      batch.box(0.06, 0.012, 0.5, CITY.dash, [s * avenue, 0.006, t]);
      batch.box(0.5, 0.012, 0.06, CITY.dash, [t, 0.006, s * avenue]);
    }
  }

  // Businesses first so their windows form one range each.
  const ranges = {} as Record<LotId, [number, number]>;
  let billboard: V3 = [0, 0, 0];
  for (const lot of Object.values(layout.lots)) {
    const start = windows.length;
    const screen = business(batch, windows, lot, rand);
    if (screen) billboard = screen;
    ranges[lot.id] = [start, windows.length];
  }
  for (const b of layout.fillers) filler(batch, windows, b, rand);

  // The barrio pitch: dark surface, chalk lines, two goals.
  const p = layout.pitch;
  const y = GROUND + 0.02;
  batch.box(p.w, 0.03, p.d, CITY.pitch, [p.x, GROUND + 0.015, p.z]);
  const line = (w: number, d: number, px: number, pz: number) => batch.box(w, 0.012, d, CITY.line, [px, y + 0.012, pz]);
  line(p.w, 0.05, p.x, p.z - p.d / 2 + 0.06);
  line(p.w, 0.05, p.x, p.z + p.d / 2 - 0.06);
  line(0.05, p.d, p.x - p.w / 2 + 0.06, p.z);
  line(0.05, p.d, p.x + p.w / 2 - 0.06, p.z);
  line(0.05, p.d, p.x, p.z);
  batch.add(new RingGeometry(0.52, 0.57, 28), CITY.line, [p.x, y + 0.02, p.z], [-Math.PI / 2, 0, 0]);
  const mouth = goalMouth(p);
  for (const s of [-1, 1]) {
    const gx = p.x + s * (p.w / 2 - 0.06);
    for (const k of [-1, 1]) batch.cylinder(0.03, 0.46, CITY.line, [gx, GROUND + 0.23, p.z + (k * mouth) / 2]);
    batch.cylinder(0.025, mouth, CITY.line, [gx, GROUND + 0.46, p.z], [Math.PI / 2, 0, 0]);
    line(0.05, mouth * 1.8, p.x + s * (p.w / 2 - 0.9), p.z);
    line(0.85, 0.05, p.x + s * (p.w / 2 - 0.48), p.z - mouth * 0.9);
    line(0.85, 0.05, p.x + s * (p.w / 2 - 0.48), p.z + mouth * 0.9);
  }

  // Trees (trunks here, canopies instanced) and lamp poles (heads instanced).
  const trees = layout.trees.map(([tx, tz]) => {
    batch.cylinder(0.055, 0.5, CITY.trunk, [tx, GROUND + 0.25, tz]);
    return { x: tx, z: tz, s: 0.82 + rand() * 0.34 };
  });
  const lamps: V3[] = layout.lamps.map(([lx, lz]) => {
    batch.cylinder(0.028, 0.92, CITY.detail, [lx, GROUND + 0.46, lz]);
    return [lx, GROUND + 0.95, lz];
  });

  return { geometry: batch.build(), windows, ranges, trees, lamps, billboard };
}

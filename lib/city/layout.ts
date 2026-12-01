import type { CityBusinessId } from "@/lib/data/city";

/**
 * The hero city's plan, in world units on the ground plane (x to the right,
 * z toward the camera). A 3 × 3 grid of blocks on a square plate: the five
 * businesses sit at the front of their blocks, facing the avenue and the
 * camera; the IA-ZR building stands in the central plaza; one block is a park
 * with the barrio pitch; the two right blocks are filler (towers behind, low
 * houses in front, so nothing tall stands between the camera and a business).
 * Deterministic for a seed, so the city and its poster never drift apart.
 */

export type Vec2 = [number, number];
/** Axis-aligned rectangle: centre (x, z), width along x, depth along z. */
export type Rect2 = { x: number; z: number; w: number; d: number };
export type LotId = CityBusinessId | "hq";
export type Lot = Rect2 & { id: LotId; height: number };
export type Box = Rect2 & { h: number; roof: "flat" | "gable"; tint: number };

export type CityLayout = {
  /** Half the plate's side: the plate spans -plate..plate on both axes. */
  plate: number;
  street: number;
  blocks: Rect2[];
  lots: Record<LotId, Lot>;
  fillers: Box[];
  trees: Vec2[];
  lamps: Vec2[];
  /** Closed sidewalk loops for the figurines. */
  walkLoops: Vec2[][];
  /** Closed lanes for the motos and cars (two directions around the plaza). */
  roadLoops: Vec2[][];
  pitch: Rect2;
};

export const PLATE = 15;
export const STREET = 2.4;
export const BLOCK = 7.8;
const STEP = BLOCK + STREET;
const MARGIN = 0.3;
const SETBACK = 0.5;

/** mulberry32: a tiny seeded generator. */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const block = (col: number, row: number): Rect2 => ({ x: col * STEP, z: row * STEP, w: BLOCK, d: BLOCK });

/** Where each lot stands (column and row of its block, -1 left/back … 1 right/front) and its size. */
const LOTS: Record<LotId, { col: number; row: number; w: number; d: number; h: number }> = {
  taller: { col: -1, row: -1, w: 5.4, d: 4.2, h: 2.4 },
  oficina: { col: 0, row: -1, w: 3.4, d: 3.4, h: 6.2 },
  tienda: { col: -1, row: 0, w: 4.4, d: 3.4, h: 1.7 },
  hq: { col: 0, row: 0, w: 3.8, d: 3.8, h: 4.6 },
  clinica: { col: 1, row: 0, w: 4.2, d: 3.8, h: 3.9 },
  restaurante: { col: 0, row: 1, w: 5.0, d: 3.8, h: 2.1 },
};

/** Two houses filling the strip behind a business, lower than the business. */
function backStrip(b: Rect2, lot: Lot, rand: () => number): Box[] {
  const front = lot.z - lot.d / 2 - 0.4;
  const back = b.z - b.d / 2 + MARGIN;
  const depth = front - back;
  if (depth < 1.2) return [];
  const w = (b.w - MARGIN * 2 - 0.4) / 2;
  return [-1, 1].map((side) => ({
    x: b.x + side * (w / 2 + 0.2),
    z: back + depth / 2,
    w,
    d: depth,
    h: 1 + rand() * Math.min(1.6, lot.height * 0.6),
    roof: rand() > 0.5 ? "gable" : "flat",
    tint: rand(),
  }));
}

/** A cols × rows grid of filler buildings inside a block, heights in [lo, hi]. */
function grid(b: Rect2, cols: number, rows: number, lo: number, hi: number, gableShare: number, rand: () => number): Box[] {
  const gap = 0.4;
  const w = (b.w - MARGIN * 2 - gap * (cols - 1)) / cols;
  const d = (b.d - MARGIN * 2 - gap * (rows - 1)) / rows;
  const out: Box[] = [];
  for (let r = 0; r < rows; r += 1)
    for (let c = 0; c < cols; c += 1)
      out.push({
        x: b.x - b.w / 2 + MARGIN + w / 2 + c * (w + gap),
        z: b.z - b.d / 2 + MARGIN + d / 2 + r * (d + gap),
        w,
        d,
        h: lo + rand() * (hi - lo),
        roof: rand() < gableShare ? "gable" : "flat",
        tint: rand(),
      });
  return out;
}

const rectLoop = (x: number, z: number, hw: number, hd: number): Vec2[] => [
  [x - hw, z - hd],
  [x + hw, z - hd],
  [x + hw, z + hd],
  [x - hw, z + hd],
];

export function cityLayout(seed = 7): CityLayout {
  const rand = random(seed);
  const blocks: Rect2[] = [];
  for (const row of [-1, 0, 1]) for (const col of [-1, 0, 1]) blocks.push(block(col, row));

  const lots = {} as Record<LotId, Lot>;
  for (const [id, spec] of Object.entries(LOTS) as [LotId, (typeof LOTS)[LotId]][]) {
    const b = block(spec.col, spec.row);
    // Businesses face the front avenue; the IA-ZR building stands in the middle of its plaza.
    const z = id === "hq" ? b.z : b.z + b.d / 2 - MARGIN - SETBACK - spec.d / 2;
    lots[id] = { id, x: b.x, z, w: spec.w, d: spec.d, height: spec.h };
  }

  const fillers: Box[] = [];
  for (const id of ["taller", "oficina", "tienda", "clinica", "restaurante"] as const) {
    const spec = LOTS[id];
    fillers.push(...backStrip(block(spec.col, spec.row), lots[id], rand));
  }
  fillers.push(...grid(block(1, -1), 2, 2, 3.2, 6.4, 0, rand));
  fillers.push(...grid(block(1, 1), 3, 2, 0.9, 1.7, 0.6, rand));

  const park = block(-1, 1);
  const pitch: Rect2 = { x: park.x, z: park.z, w: 6, d: 3.8 };

  const trees: Vec2[] = [];
  for (const side of [-1, 1])
    for (let i = 0; i < 6; i += 1) trees.push([park.x - 3.2 + i * 1.28 + (rand() - 0.5) * 0.2, park.z + side * 3.25]);
  const plaza = block(0, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) trees.push([plaza.x + sx * 3.1, plaza.z + sz * 3.1]);

  const lamps: Vec2[] = [];
  const avenue = STEP / 2;
  for (let t = -13.5; t <= 13.5; t += 4.5) {
    if (Math.abs(Math.abs(t) - avenue) < STREET) continue;
    lamps.push([avenue + STREET / 2 + 0.25, t], [-avenue - STREET / 2 - 0.25, t], [t, avenue + STREET / 2 + 0.25], [t, -avenue - STREET / 2 - 0.25]);
  }

  const walkLoops = blocks.map((b) => rectLoop(b.x, b.z, b.w / 2 - 0.22, b.d / 2 - 0.22));
  const roadLoops = [rectLoop(0, 0, avenue - 0.55, avenue - 0.55), rectLoop(0, 0, avenue + 0.55, avenue + 0.55).reverse()];

  return { plate: PLATE, street: STREET, blocks, lots, fillers, trees, lamps, walkLoops, roadLoops, pitch };
}

/** A point at distance `t` along a closed loop (wraps around). */
export function pointOnLoop(loop: Vec2[], t: number): { x: number; z: number; heading: number } {
  let total = 0;
  const lengths = loop.map((p, i) => {
    const q = loop[(i + 1) % loop.length];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    total += l;
    return l;
  });
  let d = ((t % total) + total) % total;
  for (let i = 0; i < loop.length; i += 1) {
    if (d <= lengths[i]) {
      const p = loop[i];
      const q = loop[(i + 1) % loop.length];
      const k = lengths[i] === 0 ? 0 : d / lengths[i];
      return { x: p[0] + (q[0] - p[0]) * k, z: p[1] + (q[1] - p[1]) * k, heading: Math.atan2(q[0] - p[0], q[1] - p[1]) };
    }
    d -= lengths[i];
  }
  return { x: loop[0][0], z: loop[0][1], heading: 0 };
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  QuadraticBezierCurve3,
  RingGeometry,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Vector3,
} from "three";

import type { CityLayout, Lot } from "@/lib/city/layout";
import { useCity } from "@/lib/city/store";
import type { CityBusinessId, EffectVariant } from "@/lib/data/city";
import { GROUND } from "./build-city";
import { CITY } from "./palette";

type V3 = [number, number, number];

const FACE_YAW = Math.PI / 4;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t: number) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
const easeOutBounce = (t: number) => {
  const n = 7.5625;
  const d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
};

const turquoiseFlat = () => new MeshBasicMaterial({ color: CITY.turquoise, toneMapped: false });
const creamLit = () => new MeshStandardMaterial({ color: CITY.cream, roughness: 0.8 });
const darkLit = () => new MeshStandardMaterial({ color: CITY.detail, roughness: 0.7 });

/** Seconds since the effect mounted, minus its delay. Advanced every frame, never rendered. */
function useAge(delay: number) {
  const age = useRef(-delay);
  useFrame((_, d) => {
    age.current += Math.min(d, 0.05);
  });
  return age;
}

/** Shows a group with a springy scale once its delay has passed. */
function useAppear(group: React.RefObject<Group | null>, age: React.RefObject<number>, duration = 0.7) {
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const p = clamp01(age.current / duration);
    g.visible = age.current > 0;
    // Effects grow from 55 %, never from nothing.
    g.scale.setScalar(0.55 + 0.45 * easeOutBack(p));
  });
}

/* ── Screen: a small display drawn on a canvas (web, calendar, class, board) ── */

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

function drawScreen(c: HTMLCanvasElement, variant: EffectVariant, t: number) {
  const g = c.getContext("2d");
  if (!g) return;
  const W = c.width;
  const H = c.height;
  const cream = "#EEE3CC";
  const dim = "rgba(238,227,204,0.16)";
  const turq = "#00C2B5";
  g.fillStyle = "#151515";
  g.fillRect(0, 0, W, H);
  if (variant === "web") {
    g.fillStyle = "#26231F";
    g.fillRect(0, 0, W, 30);
    for (let i = 0; i < 3; i += 1) {
      g.fillStyle = "#4A443C";
      g.beginPath();
      g.arc(18 + i * 16, 15, 5, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = dim;
    roundRect(g, 80, 9, W - 160, 12, 6);
    g.fill();
    g.fillStyle = cream;
    roundRect(g, 26, 52, W * 0.5, 20, 6);
    g.fill();
    roundRect(g, 26, 80, W * 0.36, 20, 6);
    g.fill();
    g.fillStyle = dim;
    roundRect(g, 26, 114, W * 0.44, 9, 4);
    g.fill();
    roundRect(g, 26, 130, W * 0.38, 9, 4);
    g.fill();
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    g.fillStyle = turq;
    roundRect(g, 26, 154, 116, 32, 16);
    g.fill();
    g.strokeStyle = `rgba(0,194,181,${0.55 * pulse})`;
    g.lineWidth = 3;
    roundRect(g, 20, 148, 128, 44, 22);
    g.stroke();
    const shown = Math.min(3, Math.floor(t * 1.4));
    for (let i = 0; i < 3; i += 1) {
      g.fillStyle = i < shown ? "rgba(238,227,204,0.9)" : dim;
      roundRect(g, W * 0.6, 50 + i * 46, W * 0.34, 36, 8);
      g.fill();
    }
    return;
  }
  if (variant === "calendar") {
    g.fillStyle = cream;
    roundRect(g, 22, 18, W * 0.34, 18, 6);
    g.fill();
    const cols = 5;
    const rows = 4;
    const cw = (W - 44 - (cols - 1) * 8) / cols;
    const ch = (H - 64 - (rows - 1) * 8) / rows;
    const filled = Math.floor((t * 2.4) % (cols * rows + 6));
    for (let r = 0; r < rows; r += 1)
      for (let k = 0; k < cols; k += 1) {
        const i = r * cols + k;
        g.fillStyle = i < filled ? turq : dim;
        roundRect(g, 22 + k * (cw + 8), 50 + r * (ch + 8), cw, ch, 6);
        g.fill();
      }
    return;
  }
  if (variant === "class") {
    g.fillStyle = cream;
    roundRect(g, 22, 18, W * 0.46, 18, 6);
    g.fill();
    const bars = [0.45, 0.7, 0.9];
    bars.forEach((v, i) => {
      g.fillStyle = i === 2 ? turq : "rgba(238,227,204,0.85)";
      const bh = (H - 120) * v;
      roundRect(g, 40 + i * 70, H - 70 - bh, 46, bh, 6);
      g.fill();
    });
    for (let i = 0; i < 4; i += 1) {
      g.fillStyle = "rgba(238,227,204,0.7)";
      g.beginPath();
      g.arc(W - 150 + i * 34, 60, 12, 0, Math.PI * 2);
      g.fill();
    }
    const p = (t * 0.16) % 1;
    g.fillStyle = dim;
    roundRect(g, 22, H - 40, W - 44, 12, 6);
    g.fill();
    g.fillStyle = turq;
    roundRect(g, 22, H - 40, (W - 44) * p, 12, 6);
    g.fill();
    return;
  }
  // board: a checklist ticking and a gauge filling.
  const ticked = Math.floor((t * 1.1) % 6);
  for (let i = 0; i < 4; i += 1) {
    const y = 26 + i * ((H - 40) / 4);
    g.strokeStyle = i < ticked ? turq : "rgba(238,227,204,0.5)";
    g.lineWidth = 4;
    g.strokeRect(24, y, 26, 26);
    if (i < ticked) {
      g.beginPath();
      g.moveTo(29, y + 13);
      g.lineTo(36, y + 20);
      g.lineTo(46, y + 6);
      g.stroke();
    }
    g.fillStyle = i < ticked ? "rgba(238,227,204,0.9)" : dim;
    roundRect(g, 64, y + 7, W * 0.42, 12, 6);
    g.fill();
  }
  const cx = W - 92;
  const cy = H / 2;
  g.lineWidth = 16;
  g.strokeStyle = dim;
  g.beginPath();
  g.arc(cx, cy, 52, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = turq;
  g.beginPath();
  g.arc(cx, cy, 52, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, ticked / 4));
  g.stroke();
}

function ScreenFx({ position, w, h, post, variant, delay, yaw = FACE_YAW }: { position: V3; w: number; h: number; post: number; variant: EffectVariant; delay: number; yaw?: number }) {
  const [canvas] = useState(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = Math.round((512 * h) / w);
    return c;
  });
  const [texture] = useState(() => {
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    return t;
  });
  const [materials] = useState(() => ({ screen: new MeshBasicMaterial({ map: texture, toneMapped: false }), frame: darkLit() }));
  const group = useRef<Group>(null);
  const age = useAge(delay);
  const last = useRef(-1);
  useAppear(group, age);
  useEffect(() => () => texture.dispose(), [texture]);
  useFrame(() => {
    const a = age.current;
    const step = Math.floor(a * 5);
    if (a > 0 && step !== last.current) {
      last.current = step;
      drawScreen(canvas, variant, a);
      texture.needsUpdate = true;
    }
  });
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <group ref={group} visible={false}>
        <mesh material={materials.frame} position={[0, 0, -0.04]}>
          <boxGeometry args={[w + 0.12, h + 0.12, 0.05]} />
        </mesh>
        <mesh material={materials.screen}>
          <planeGeometry args={[w, h]} />
        </mesh>
        {post > 0 ? (
          <mesh material={materials.frame} position={[0, -h / 2 - post / 2, -0.04]}>
            <cylinderGeometry args={[0.04, 0.04, post, 8]} />
          </mesh>
        ) : null}
      </group>
    </group>
  );
}

/* ── Pin: a map marker dropping onto the roof, or review stars filling up ── */

function starShape(outer: number, inner: number) {
  const s = new Shape();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 ? inner : outer;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
}

function PinFx({ position, variant, delay }: { position: V3; variant?: EffectVariant; delay: number }) {
  const camera = useThree((s) => s.camera);
  const group = useRef<Group>(null);
  const ring = useRef<Mesh>(null);
  const stars = useRef<Mesh[]>([]);
  const age = useAge(delay);
  const [materials] = useState(() => ({
    pin: turquoiseFlat(),
    core: new MeshBasicMaterial({ color: CITY.cream, toneMapped: false }),
    ring: new MeshBasicMaterial({ color: CITY.turquoise, toneMapped: false, transparent: true, side: DoubleSide, depthWrite: false }),
    stars: Array.from({ length: 5 }, () => new MeshBasicMaterial({ color: CITY.cream, toneMapped: false, transparent: true, opacity: 0.35, side: DoubleSide })),
  }));
  const [star] = useState(() => new ShapeGeometry(starShape(0.2, 0.09)));
  const isStars = variant === "stars";
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const a = age.current;
    g.visible = a > 0;
    if (a <= 0) return;
    if (isStars) {
      // The ring of stars turns slowly; each star always faces the camera.
      stars.current.forEach((m, i) => {
        const ang = (i / 5) * Math.PI * 2 + a * 0.5;
        m.position.set(Math.cos(ang) * 0.95, 0, Math.sin(ang) * 0.95);
        m.quaternion.copy(camera.quaternion);
        const on = a * 1.4 > i + 0.5;
        const p = clamp01(a * 2 - i * 0.4);
        m.scale.setScalar(p <= 0 ? 0.0001 : 0.4 + 0.6 * easeOutBack(p));
        materials.stars[i].opacity = on ? 1 : 0.35;
        materials.stars[i].color.set(on ? CITY.turquoise : CITY.cream);
      });
      return;
    }
    const p = clamp01(a / 1.0);
    g.position.y = position[1] + 2.6 * (1 - easeOutBounce(p)) + (p >= 1 ? Math.sin(a * 2) * 0.05 : 0);
    g.rotation.y = a * 0.8;
    const r = ring.current;
    if (r) {
      const ph = (a * 0.8) % 1;
      r.scale.setScalar(0.6 + ph * 1.8);
      materials.ring.opacity = p >= 1 ? 0.7 * (1 - ph) : 0;
      r.position.y = position[1] - g.position.y + 0.02;
    }
  });
  if (isStars)
    return (
      <group ref={group} position={position} visible={false}>
        {Array.from({ length: 5 }, (_, i) => (
          <mesh
            key={i}
            ref={(m) => {
              if (m) stars.current[i] = m;
            }}
            geometry={star}
            material={materials.stars[i]}
          />
        ))}
      </group>
    );
  return (
    <group ref={group} position={position} visible={false}>
      <mesh material={materials.pin} position={[0, 0.78, 0]}>
        <sphereGeometry args={[0.3, 20, 14]} />
      </mesh>
      <mesh material={materials.core} position={[0, 0.78, 0.22]}>
        <sphereGeometry args={[0.11, 12, 10]} />
      </mesh>
      <mesh material={materials.pin} position={[0, 0.42, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.27, 0.62, 18]} />
      </mesh>
      <mesh ref={ring} material={materials.ring} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.22, 0.27, 36]} />
      </mesh>
    </group>
  );
}

/* ── Bars: a small chart rising beside the business ── */

const BAR_HEIGHTS = [0.45, 0.75, 0.6, 1.0, 1.35];

function BarsFx({ position, delay, yaw = FACE_YAW }: { position: V3; delay: number; yaw?: number }) {
  const bars = useRef<Mesh[]>([]);
  const group = useRef<Group>(null);
  const age = useAge(delay);
  const [materials] = useState(() => ({ bar: creamLit(), hot: turquoiseFlat(), base: darkLit() }));
  useFrame(() => {
    const a = age.current;
    if (group.current) group.current.visible = a > 0;
    bars.current.forEach((m, i) => {
      const grow = easeOutCubic(clamp01((a - i * 0.12) / 0.6));
      const hgt = Math.max(0.001, BAR_HEIGHTS[i] * grow * (1 + 0.04 * Math.sin(a * 1.6 + i)));
      m.scale.y = hgt;
      m.position.y = 0.04 + hgt / 2;
    });
  });
  return (
    <group ref={group} position={position} rotation={[0, yaw, 0]} visible={false}>
      <mesh material={materials.base} position={[0, 0.02, 0]}>
        <boxGeometry args={[1.55, 0.04, 0.5]} />
      </mesh>
      {BAR_HEIGHTS.map((_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) bars.current[i] = m;
          }}
          material={i === BAR_HEIGHTS.length - 1 ? materials.hot : materials.bar}
          position={[-0.56 + i * 0.28, 0.05, 0]}
          castShadow
        >
          <boxGeometry args={[0.2, 1, 0.2]} />
        </mesh>
      ))}
    </group>
  );
}

/* ── Rings: QR tiles on tables or sensors on machines, pulsing ── */

function RingsFx({ points, variant, delay }: { points: V3[]; variant?: EffectVariant; delay: number }) {
  const group = useRef<Group>(null);
  const rings = useRef<Mesh[]>([]);
  const tips = useRef<Mesh[]>([]);
  const age = useAge(delay);
  const sensors = variant === "sensors";
  const [materials] = useState(() => ({
    rings: points.flatMap(() => [0, 1].map(() => new MeshBasicMaterial({ color: CITY.turquoise, toneMapped: false, transparent: true, side: DoubleSide, depthWrite: false }))),
    tip: turquoiseFlat(),
    dark: darkLit(),
  }));
  const [ringGeo] = useState(() => new RingGeometry(0.15, 0.19, 32));
  useFrame(() => {
    const a = age.current;
    if (group.current) group.current.visible = a > 0;
    rings.current.forEach((m, i) => {
      const ph = (a * 0.7 + (i % 2) * 0.5 + Math.floor(i / 2) * 0.17) % 1;
      m.scale.setScalar(0.4 + ph * (sensors ? 2.4 : 1.8));
      materials.rings[i].opacity = 0.8 * (1 - ph) * clamp01(a);
    });
    tips.current.forEach((m, i) => m.scale.setScalar(0.7 + 0.3 * Math.max(0, Math.sin(a * 5 + i * 1.3))));
  });
  return (
    <group ref={group} visible={false}>
      {points.map((p, i) => {
        const top = sensors ? 0.5 : 0.03;
        return (
          <group key={i} position={p}>
            {sensors ? (
              <mesh material={materials.dark} position={[0, 0.25, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.5, 6]} />
              </mesh>
            ) : (
              <mesh material={materials.dark} position={[0, 0.012, 0]}>
                <boxGeometry args={[0.2, 0.024, 0.2]} />
              </mesh>
            )}
            <mesh
              ref={(m) => {
                if (m) tips.current[i] = m;
              }}
              material={materials.tip}
              position={[0, top, 0]}
            >
              {sensors ? <sphereGeometry args={[0.06, 10, 8]} /> : <boxGeometry args={[0.1, 0.012, 0.1]} />}
            </mesh>
            {[0, 1].map((k) => (
              <mesh
                key={k}
                ref={(m) => {
                  if (m) rings.current[i * 2 + k] = m;
                }}
                geometry={ringGeo}
                material={materials.rings[i * 2 + k]}
                position={[0, top + 0.01, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              />
            ))}
          </group>
        );
      })}
    </group>
  );
}

/* ── Bubbles: WhatsApp messages flying in, answers flying back ── */

function bubbleGeometry() {
  const w = 0.46;
  const h = 0.28;
  const r = 0.09;
  const s = new Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(-w / 2 + 0.12, -h / 2);
  s.lineTo(-w / 2 + 0.02, -h / 2 - 0.1);
  s.lineTo(-w / 2 + 0.06, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return new ShapeGeometry(s, 6);
}

function BubblesFx({ from, to, delay }: { from: V3[]; to: V3; delay: number }) {
  const camera = useThree((s) => s.camera);
  const group = useRef<Group>(null);
  const bubbles = useRef<Mesh[]>([]);
  const age = useAge(delay);
  const [geo] = useState(bubbleGeometry);
  const [materials] = useState(() => ({
    in: new MeshBasicMaterial({ color: CITY.cream, toneMapped: false, side: DoubleSide }),
    out: new MeshBasicMaterial({ color: CITY.turquoise, toneMapped: false, side: DoubleSide }),
  }));
  const [curves] = useState(() =>
    from.map((f) => {
      const a = new Vector3(...f);
      const b = new Vector3(...to);
      const mid = a.clone().lerp(b, 0.5).add(new Vector3(0, 1.3, 0));
      return new QuadraticBezierCurve3(a, mid, b);
    })
  );
  const tmp = useRef(new Vector3());
  useFrame(() => {
    const a = age.current;
    if (group.current) group.current.visible = a > 0;
    bubbles.current.forEach((m, i) => {
      const cycle = 2.6;
      const ph = ((a + i * 0.43) % cycle) / cycle;
      const incoming = ph < 0.5;
      const k = incoming ? ph * 2 : (ph - 0.5) * 2;
      const curve = curves[i % curves.length];
      curve.getPoint(incoming ? k : 1 - k, tmp.current);
      m.position.copy(tmp.current);
      m.material = incoming ? materials.in : materials.out;
      const pop = Math.sin(Math.PI * k);
      m.scale.setScalar(Math.max(0.0001, Math.min(1, pop * 1.6)));
      m.quaternion.copy(camera.quaternion);
    });
  });
  return (
    <group ref={group} visible={false}>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) bubbles.current[i] = m;
          }}
          geometry={geo}
          material={materials.in}
        />
      ))}
    </group>
  );
}

/* ── Shield: a dome of lines rising around the business, a scan ring sweeping it ── */

function domeGeometry(radius: number) {
  const pts: number[] = [];
  const seg = 12;
  for (let m = 0; m < 10; m += 1) {
    const ang = (m / 10) * Math.PI * 2;
    for (let s = 0; s < seg; s += 1) {
      const a0 = (s / seg) * (Math.PI / 2);
      const a1 = ((s + 1) / seg) * (Math.PI / 2);
      pts.push(Math.cos(a0) * Math.cos(ang) * radius, Math.sin(a0) * radius, Math.cos(a0) * Math.sin(ang) * radius);
      pts.push(Math.cos(a1) * Math.cos(ang) * radius, Math.sin(a1) * radius, Math.cos(a1) * Math.sin(ang) * radius);
    }
  }
  for (const hgt of [0.3, 0.6, 0.85]) {
    const y = hgt * radius;
    const r = Math.sqrt(radius * radius - y * y);
    for (let s = 0; s < 40; s += 1) {
      const a0 = (s / 40) * Math.PI * 2;
      const a1 = ((s + 1) / 40) * Math.PI * 2;
      pts.push(Math.cos(a0) * r, y, Math.sin(a0) * r, Math.cos(a1) * r, y, Math.sin(a1) * r);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pts, 3));
  return g;
}

function ShieldFx({ center, radius, height, delay }: { center: V3; radius: number; height: number; delay: number }) {
  const group = useRef<Group>(null);
  const scan = useRef<Mesh>(null);
  const age = useAge(delay);
  const [geo] = useState(() => domeGeometry(radius));
  const [materials] = useState(() => ({
    lines: new LineBasicMaterial({ color: CITY.turquoise, toneMapped: false, transparent: true, opacity: 0.42 }),
    scan: new MeshBasicMaterial({ color: CITY.turquoise, toneMapped: false, transparent: true, opacity: 0.5, side: DoubleSide, depthWrite: false }),
  }));
  const [scanGeo] = useState(() => new RingGeometry(0.97, 1, 64));
  const stretch = height / radius;
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const a = age.current;
    g.visible = a > 0;
    g.scale.set(1, Math.max(0.0001, stretch * easeOutCubic(clamp01(a / 1.2))), 1);
    const s = scan.current;
    if (s) {
      const u = 0.5 - 0.5 * Math.cos(a * 1.1);
      const y = u * radius * 0.92;
      const r = Math.sqrt(Math.max(0.0001, radius * radius - y * y));
      s.position.y = y;
      s.scale.set(r, r, 1);
    }
  });
  return (
    <group ref={group} position={center} visible={false}>
      <lineSegments geometry={geo} material={materials.lines} />
      <mesh ref={scan} geometry={scanGeo} material={materials.scan} rotation={[-Math.PI / 2, 0, 0]} />
    </group>
  );
}

/* ── Pulses: data travelling to a cloud, or along a flow of steps ── */

function PulsesFx({ from, nodes, variant, delay }: { from: V3; nodes: V3[]; variant?: EffectVariant; delay: number }) {
  const group = useRef<Group>(null);
  const pulses = useRef<Mesh[]>([]);
  const age = useAge(delay);
  const cloud = variant === "cloud";
  const [path] = useState(() => {
    if (cloud) {
      const a = new Vector3(...from);
      const b = new Vector3(...nodes[0]);
      const mid = a.clone().lerp(b, 0.5).add(new Vector3(0.6, 0.9, 0.6));
      return new QuadraticBezierCurve3(a, mid, b).getPoints(28);
    }
    return [from, ...nodes].map((p) => new Vector3(...p));
  });
  const [lineGeo] = useState(() => new BufferGeometry().setFromPoints(path));
  const [materials] = useState(() => ({
    line: new LineBasicMaterial({ color: CITY.turquoise, toneMapped: false, transparent: true, opacity: 0 }),
    pulse: turquoiseFlat(),
    node: creamLit(),
  }));
  // A line through the path points: created once, so React never rebuilds it.
  const [line] = useState(() => new Line(lineGeo, materials.line));
  const [lengths] = useState(() => {
    const out = [0];
    for (let i = 1; i < path.length; i += 1) out.push(out[i - 1] + path[i].distanceTo(path[i - 1]));
    return out;
  });
  const at = (u: number, v: Vector3) => {
    const total = lengths[lengths.length - 1];
    const d = u * total;
    let i = 1;
    while (i < lengths.length - 1 && lengths[i] < d) i += 1;
    const k = (d - lengths[i - 1]) / Math.max(1e-6, lengths[i] - lengths[i - 1]);
    return v.copy(path[i - 1]).lerp(path[i], clamp01(k));
  };
  const nodeGroup = useRef<Group>(null);
  const tmp = useRef(new Vector3());
  useFrame(() => {
    const a = age.current;
    if (group.current) group.current.visible = a > 0;
    materials.line.opacity = 0.4 * clamp01(a / 0.8);
    if (nodeGroup.current) nodeGroup.current.scale.setScalar(Math.max(0.0001, easeOutBack(clamp01(a / 0.7))));
    pulses.current.forEach((m, i) => {
      at(((a * (cloud ? 0.45 : 0.32)) + i / pulses.current.length) % 1, tmp.current);
      m.position.copy(tmp.current);
      m.visible = a > 0.4;
    });
  });
  return (
    <group ref={group} visible={false}>
      <primitive object={line} />
      {Array.from({ length: 4 }, (_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) pulses.current[i] = m;
          }}
          material={materials.pulse}
        >
          <sphereGeometry args={[0.075, 10, 8]} />
        </mesh>
      ))}
      <group ref={nodeGroup}>
        {cloud ? (
          <group position={nodes[0]}>
            {[
              [0, 0, 0, 0.42],
              [0.38, -0.08, 0.1, 0.32],
              [-0.36, -0.1, -0.05, 0.3],
              [0.12, 0.2, -0.1, 0.3],
              [-0.1, -0.12, 0.3, 0.26],
            ].map(([x, y, z, r], i) => (
              <mesh key={i} material={materials.node} position={[x, y, z]}>
                <sphereGeometry args={[r, 12, 10]} />
              </mesh>
            ))}
          </group>
        ) : (
          nodes.map((p, i) => (
            <mesh key={i} material={materials.node} position={p}>
              <boxGeometry args={[0.3, 0.3, 0.3]} />
            </mesh>
          ))
        )}
      </group>
    </group>
  );
}

/* ── Growth: an annex rising beside the business, scaffold first, flag last ── */

function GrowthFx({ position, size, delay }: { position: V3; size: V3; delay: number }) {
  const gl = useThree((s) => s.gl);
  const annex = useRef<Mesh>(null);
  const flag = useRef<Group>(null);
  const scaffold = useRef<Group>(null);
  const age = useAge(delay);
  const done = useRef(false);
  const [materials] = useState(() => ({
    wall: new MeshStandardMaterial({ color: CITY.wall, roughness: 0.9 }),
    scaffold: new LineBasicMaterial({ color: CITY.detail, transparent: true, opacity: 0 }),
    flag: turquoiseFlat(),
    pole: darkLit(),
  }));
  const [edges] = useState(() => {
    const [w, h, d] = size;
    const x = w / 2 + 0.06;
    const z = d / 2 + 0.06;
    const pts: number[] = [];
    for (const [ax, az] of [
      [-x, -z],
      [x, -z],
      [x, z],
      [-x, z],
    ])
      pts.push(ax, 0, az, ax, h, az);
    for (const y of [h * 0.33, h * 0.66, h])
      for (const [a, b] of [
        [[-x, -z], [x, -z]],
        [[x, -z], [x, z]],
        [[x, z], [-x, z]],
        [[-x, z], [-x, -z]],
      ] as const)
        pts.push(a[0], y, a[1], b[0], y, b[1]);
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pts, 3));
    return g;
  });
  useFrame(() => {
    const a = age.current;
    materials.scaffold.opacity = 0.7 * clamp01(a / 0.4) * (1 - clamp01((a - 2.2) / 0.8));
    if (scaffold.current) scaffold.current.visible = a > 0;
    const grow = easeOutCubic(clamp01((a - 0.4) / 1.4));
    const m = annex.current;
    if (m) {
      m.visible = grow > 0.001;
      m.scale.y = Math.max(0.0001, grow);
      m.position.y = (size[1] * grow) / 2;
    }
    const f = flag.current;
    if (f) {
      const p = clamp01((a - 1.9) / 0.5);
      f.visible = p > 0;
      f.scale.setScalar(Math.max(0.0001, easeOutBack(p)));
      f.rotation.y = Math.sin(a * 2) * 0.15;
    }
    if (!done.current && a > 2.0) {
      done.current = true;
      gl.shadowMap.needsUpdate = true;
    }
  });
  return (
    <group position={position}>
      <group ref={scaffold} visible={false}>
        <lineSegments geometry={edges} material={materials.scaffold} />
      </group>
      <mesh ref={annex} material={materials.wall} visible={false} castShadow receiveShadow>
        <boxGeometry args={size} />
      </mesh>
      <group ref={flag} position={[0, size[1], 0]} visible={false}>
        <mesh material={materials.pole} position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.7, 6]} />
        </mesh>
        <mesh material={materials.flag} position={[0.2, 0.58, 0]}>
          <boxGeometry args={[0.38, 0.22, 0.015]} />
        </mesh>
      </group>
    </group>
  );
}

/* ── Where each business shows its three solutions ── */

const DELAYS = [0.45, 0.85, 1.25];

function BusinessEffects({ id, lot }: { id: CityBusinessId; lot: Lot }) {
  const { x, z, w, d, height: h } = lot;
  const top = GROUND + h;
  const front = z + d / 2;
  switch (id) {
    case "tienda":
      return (
        <>
          <ScreenFx position={[x - 0.6, top + 1.25, z - 0.2]} w={2.0} h={1.24} post={0.62} variant="web" delay={DELAYS[0]} />
          <PinFx position={[x + 1.45, top + 0.06, z + 0.35]} variant="map" delay={DELAYS[1]} />
          <BarsFx position={[x + w / 2 + 0.75, GROUND, z + 0.5]} delay={DELAYS[2]} />
        </>
      );
    case "restaurante":
      return (
        <>
          <RingsFx points={[-1.35, 0, 1.35].map((k) => [x + k, GROUND + 0.37, front + 0.62] as V3)} variant="qr" delay={DELAYS[0]} />
          <BubblesFx
            from={[
              [x - 2.8, GROUND + 0.6, front + 1.0],
              [x + 3.0, GROUND + 0.6, front + 0.8],
              [x + 3.4, GROUND + 0.6, z - 0.6],
            ]}
            to={[x, GROUND + 1.3, front + 0.12]}
            delay={DELAYS[1]}
          />
          <PinFx position={[x, top + 1.1, z]} variant="stars" delay={DELAYS[2]} />
        </>
      );
    case "clinica":
      return (
        <>
          <ScreenFx position={[x + w / 2 + 1.05, GROUND + 1.35, z + 0.7]} w={1.5} h={0.98} post={0.82} variant="calendar" delay={DELAYS[0]} />
          <ShieldFx center={[x, GROUND, z]} radius={Math.max(w, d) * 0.68} height={h + 0.7} delay={DELAYS[1]} />
          <PulsesFx from={[x - 0.6, top + 0.12, z - 0.4]} nodes={[[x - 1.5, top + 2.3, z - 1.3]]} variant="cloud" delay={DELAYS[2]} />
        </>
      );
    case "taller":
      return (
        <>
          <RingsFx points={[-1.6, 0, 1.6].map((k) => [x + k, GROUND + 2.12, z + d / 2 - 0.5] as V3)} variant="sensors" delay={DELAYS[0]} />
          <BarsFx position={[x + 1.35, GROUND, front + 0.42]} delay={DELAYS[1]} />
          <GrowthFx position={[x + w / 2 + 0.62, GROUND, z]} size={[1.0, 2.2, 2.6]} delay={DELAYS[2]} />
        </>
      );
    case "oficina":
      return (
        <>
          <PulsesFx
            from={[x, top + 0.2, z]}
            nodes={[
              [x - 2.0, top + 0.6, z + 0.9],
              [x - 0.7, top + 1.4, z + 1.7],
              [x + 0.9, top + 1.5, z + 1.3],
              [x + 2.0, top + 0.7, z + 0.2],
            ]}
            variant="flow"
            delay={DELAYS[0]}
          />
          <ScreenFx position={[x + w / 2 + 1.15, GROUND + 1.45, z + 0.5]} w={1.6} h={1.0} post={0.92} variant="class" delay={DELAYS[1]} />
          <ScreenFx position={[x - w / 2 - 1.15, GROUND + 1.45, z + 0.5]} w={1.6} h={1.0} post={0.92} variant="board" delay={DELAYS[2]} />
        </>
      );
  }
}

/** Every transformed business keeps its effects running, so the city fills with digital life. */
export function CityEffects({ layout }: { layout: CityLayout }) {
  const transformed = useCity((s) => s.transformed);
  return (
    <>
      {transformed.map((id) => (
        <BusinessEffects key={id} id={id} lot={layout.lots[id]} />
      ))}
    </>
  );
}


/* ── Search highlight: a turquoise ring pulsing around each business the hero search matches ── */

function HighlightRing({ lot }: { lot: Lot }) {
  const pulse = useRef<Mesh>(null);
  const time = useRef(0);
  const [materials] = useState(() => ({
    pulse: new MeshBasicMaterial({ color: CITY.turquoise, toneMapped: false, transparent: true, side: DoubleSide, depthWrite: false }),
    steady: new MeshBasicMaterial({ color: CITY.turquoise, toneMapped: false, transparent: true, opacity: 0.55, side: DoubleSide, depthWrite: false }),
  }));
  const [geo] = useState(() => new RingGeometry(0.93, 1, 56));
  const r = Math.max(lot.w, lot.d) * 0.78;
  useFrame((_, delta) => {
    time.current += Math.min(delta, 0.05);
    const ph = (time.current * 0.9) % 1;
    const m = pulse.current;
    if (m) m.scale.setScalar(r * (1 + ph * 0.4));
    materials.pulse.opacity = 0.85 * (1 - ph);
  });
  return (
    <group position={[lot.x, GROUND + 0.03, lot.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh geometry={geo} material={materials.steady} scale={r} />
      <mesh ref={pulse} geometry={geo} material={materials.pulse} />
    </group>
  );
}

export function CityHighlight({ layout }: { layout: CityLayout }) {
  const ids = useCity((s) => s.highlight);
  return (
    <>
      {ids.map((id) => (
        <HighlightRing key={id} lot={layout.lots[id]} />
      ))}
    </>
  );
}

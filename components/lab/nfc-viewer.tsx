"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import { CanvasTexture, SRGBColorSpace, type Group } from "three";

import { encodeQr } from "@/lib/qr";

export type Finish = "piano" | "marfil" | "turquesa" | "metal";

export const FINISHES: Record<Finish, { body: string; ink: string; accent: string; roughness: number; metalness: number; clearcoat: number }> = {
  piano: { body: "#151515", ink: "#eee3cc", accent: "#00c2b5", roughness: 0.82, metalness: 0, clearcoat: 0.1 },
  marfil: { body: "#eee3cc", ink: "#151515", accent: "#005c56", roughness: 0.7, metalness: 0, clearcoat: 0.2 },
  turquesa: { body: "#00c2b5", ink: "#151515", accent: "#151515", roughness: 0.55, metalness: 0, clearcoat: 0.5 },
  metal: { body: "#b9b4a8", ink: "#151515", accent: "#005c56", roughness: 0.32, metalness: 0.85, clearcoat: 0.6 },
};

const W = 1024;
const H = Math.round((W * 54) / 85.6);

function roundRect(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.arcTo(W, 0, W, H, r);
  ctx.arcTo(W, H, 0, H, r);
  ctx.arcTo(0, H, 0, 0, r);
  ctx.arcTo(0, 0, W, 0, r);
  ctx.closePath();
}

function fit(ctx: CanvasRenderingContext2D, text: string, max: number, size: number, weight: number) {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px "Host Grotesk", system-ui, sans-serif`;
    s -= 2;
  } while (ctx.measureText(text).width > max && s > 20);
}

function drawFront(canvas: HTMLCanvasElement, f: (typeof FINISHES)[Finish], name: string, company: string, ph: { name: string; company: string }) {
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, W, H);
  roundRect(ctx, 44);
  ctx.fillStyle = f.body;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Brand mark: hexagon with a live core.
  ctx.strokeStyle = f.ink;
  ctx.lineWidth = 6;
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    const x = 96 + Math.cos(a) * 34;
    const y = 104 + Math.sin(a) * 34;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = f.accent;
  ctx.beginPath();
  ctx.arc(96, 104, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = f.ink;
  ctx.font = '600 34px "Host Grotesk", system-ui, sans-serif';
  ctx.fillText("IA-ZR", 152, 116);
  // Contactless waves.
  ctx.strokeStyle = f.ink;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(W - 130, 104, 18 + i * 18, -Math.PI / 4, Math.PI / 4);
    ctx.stroke();
  }
  fit(ctx, name || ph.name, W - 192, 76, 600);
  ctx.fillStyle = f.ink;
  ctx.fillText(name || ph.name, 96, H - 168);
  fit(ctx, company || ph.company, W - 192, 40, 400);
  ctx.globalAlpha = 0.82;
  ctx.fillText(company || ph.company, 96, H - 108);
  ctx.globalAlpha = 1;
  ctx.fillStyle = f.accent;
  ctx.fillRect(96, H - 76, 120, 6);
  ctx.restore();
}

function drawBack(canvas: HTMLCanvasElement, f: (typeof FINISHES)[Finish], qrText: string, hint: string) {
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, W, H);
  roundRect(ctx, 44);
  ctx.fillStyle = f.body;
  ctx.fill();
  const modules = encodeQr(qrText);
  const n = modules.length;
  const size = 360;
  const cell = size / (n + 4);
  const x0 = W - size - 96;
  const y0 = (H - size) / 2;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(x0, y0, size, size, 20);
  ctx.fill();
  ctx.fillStyle = "#151515";
  modules.forEach((row, y) => row.forEach((on, x) => on && ctx.fillRect(x0 + (x + 2) * cell, y0 + (y + 2) * cell, Math.ceil(cell), Math.ceil(cell))));
  ctx.fillStyle = f.ink;
  ctx.font = '600 44px "Host Grotesk", system-ui, sans-serif';
  ctx.fillText(hint, 96, H / 2 - 8);
  ctx.font = '400 30px "Host Grotesk", system-ui, sans-serif';
  ctx.globalAlpha = 0.8;
  ctx.fillText("NFC · QR · iazr.tech", 96, H / 2 + 44);
  ctx.globalAlpha = 1;
}

function Card({ finish, name, company, qrText, hint, spin, ph }: { finish: Finish; name: string; company: string; qrText: string; hint: string; spin: boolean; ph: { name: string; company: string } }) {
  const f = FINISHES[finish];
  const group = useRef<Group>(null);
  const [front] = useState(() => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  });
  const [back] = useState(() => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  });

  useEffect(() => {
    drawFront(front.image as HTMLCanvasElement, f, name.trim(), company.trim(), ph);
    front.needsUpdate = true;
  }, [front, f, name, company, ph]);
  useEffect(() => {
    drawBack(back.image as HTMLCanvasElement, f, qrText, hint);
    back.needsUpdate = true;
  }, [back, f, qrText, hint]);
  useEffect(() => () => {
    front.dispose();
    back.dispose();
  }, [front, back]);

  useFrame((_, dt) => {
    if (spin && group.current) group.current.rotation.y += dt * 0.35;
  });

  return (
    <group ref={group} rotation={[0.08, -0.35, 0]}>
      <RoundedBox args={[8.56, 5.4, 0.1]} radius={0.36} smoothness={4}>
        <meshPhysicalMaterial color={f.body} roughness={f.roughness} metalness={f.metalness} clearcoat={f.clearcoat} />
      </RoundedBox>
      <mesh position={[0, 0, 0.051]}>
        <planeGeometry args={[8.56, 5.4]} />
        <meshPhysicalMaterial map={front} transparent roughness={f.roughness} metalness={f.metalness * 0.6} clearcoat={f.clearcoat} />
      </mesh>
      <mesh position={[0, 0, -0.051]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[8.56, 5.4]} />
        <meshPhysicalMaterial map={back} transparent roughness={f.roughness} metalness={f.metalness * 0.6} clearcoat={f.clearcoat} />
      </mesh>
    </group>
  );
}

/** The R3F scene: one card, soft key and rim light, orbit without zoom or pan. Loaded only on the client. */
export default function NfcViewer({ finish, name, company, qrText, hint, label, ph }: { finish: Finish; name: string; company: string; qrText: string; hint: string; label: string; ph: { name: string; company: string } }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="h-full w-full" role="img" aria-label={label} onPointerDown={() => setTouched(true)}>
      <Canvas frameloop={visible ? "always" : "never"} dpr={[1, 2]} camera={{ position: [0, 0, 11], fov: 40 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.55} />
        <directionalLight position={[4, 6, 8]} intensity={1.6} />
        <directionalLight position={[-6, -2, -6]} intensity={0.6} />
        <Card finish={finish} name={name} company={company} qrText={qrText} hint={hint} spin={!reduced && !touched} ph={ph} />
        <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 3} maxPolarAngle={(2 * Math.PI) / 3} rotateSpeed={0.7} />
      </Canvas>
    </div>
  );
}

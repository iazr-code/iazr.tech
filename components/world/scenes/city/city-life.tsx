"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { BoxGeometry, CapsuleGeometry, Color, CylinderGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { pointOnLoop, type CityLayout } from "@/lib/city/layout";
import { BALL_RADIUS, kick, stepBall, type Ball } from "@/lib/city/ball";
import { cityStore, markGoal } from "@/lib/city/store";
import type { QualityTier } from "@/lib/world/quality";
import { GROUND } from "./build-city";
import { worldAnchors } from "./anchors";
import { CITY } from "./palette";

function figureGeometry() {
  const body = new CapsuleGeometry(0.07, 0.18, 2, 6).translate(0, 0.16, 0);
  const head = new SphereGeometry(0.062, 8, 6).translate(0, 0.39, 0);
  return mergeGeometries([body, head], false)!;
}
function carGeometry() {
  const body = new BoxGeometry(0.24, 0.15, 0.46).translate(0, 0.11, 0);
  const cabin = new BoxGeometry(0.22, 0.12, 0.24).translate(0, 0.24, -0.03);
  return mergeGeometries([body, cabin], false)!;
}
function motoGeometry() {
  const frame = new BoxGeometry(0.07, 0.12, 0.32).translate(0, 0.1, 0);
  const rider = new CapsuleGeometry(0.055, 0.12, 2, 6).translate(0, 0.27, -0.02);
  return mergeGeometries([frame, rider], false)!;
}

const FIGURE = figureGeometry();
const CAR = carGeometry();
const MOTO = motoGeometry();
const COUNTS: Record<Exclude<QualityTier, "static">, { people: number; cars: number; motos: number }> = {
  high: { people: 40, cars: 3, motos: 3 },
  medium: { people: 28, cars: 3, motos: 2 },
  low: { people: 14, cars: 2, motos: 2 },
};

type Walker = { loop: number; t0: number; speed: number; side: number };

/** Figurines on the sidewalks, motos and cars around the plaza, the agent drone and the barrio ball. */
export function CityLife({ layout, tier }: { layout: CityLayout; tier: Exclude<QualityTier, "static"> }) {
  const counts = COUNTS[tier];
  const [walkers] = useState<Walker[]>(() => {
    let a = 23;
    const r = () => ((a = (a * 16807) % 2147483647) / 2147483647);
    return Array.from({ length: COUNTS.high.people }, () => ({
      loop: Math.floor(r() * layout.walkLoops.length),
      t0: r() * 40,
      speed: (0.32 + r() * 0.26) * (r() > 0.5 ? 1 : -1),
      side: (r() - 0.5) * 0.16,
    }));
  });
  const [materials] = useState(() => ({
    figure: new MeshStandardMaterial({ roughness: 0.85 }),
    vehicle: new MeshStandardMaterial({ roughness: 0.6 }),
    ball: new MeshStandardMaterial({ color: CITY.ball, roughness: 0.55 }),
  }));
  const people = useRef<InstancedMesh>(null);
  const cars = useRef<InstancedMesh>(null);
  const motos = useRef<InstancedMesh>(null);
  const ballMesh = useRef<Mesh>(null);
  const ball = useRef<Ball>({ x: layout.pitch.x - 0.9, z: layout.pitch.z + 0.2, vx: 0, vz: 0 });
  const kicks = useRef(cityStore.get().kicks);
  const clock = useRef(0);
  const o = useRef(new Object3D());
  const axis = useRef(new Vector3());

  useLayoutEffect(() => {
    const p = people.current;
    if (p) for (let i = 0; i < counts.people; i += 1) p.setColorAt(i, new Color(i % 5 === 0 ? CITY.figureAlt : CITY.figure));
    if (p?.instanceColor) p.instanceColor.needsUpdate = true;
    const c = cars.current;
    if (c) for (let i = 0; i < counts.cars; i += 1) c.setColorAt(i, new Color(i % 2 ? CITY.detail : CITY.cream));
    if (c?.instanceColor) c.instanceColor.needsUpdate = true;
    const m = motos.current;
    if (m) for (let i = 0; i < counts.motos; i += 1) m.setColorAt(i, new Color(CITY.detail));
    if (m?.instanceColor) m.instanceColor.needsUpdate = true;
  }, [counts]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    clock.current += dt;
    const t = clock.current;
    const obj = o.current;

    const p = people.current;
    if (p) {
      for (let i = 0; i < counts.people; i += 1) {
        const w = walkers[i];
        const at = pointOnLoop(layout.walkLoops[w.loop], w.t0 + w.speed * t);
        const bob = Math.abs(Math.sin(t * 7 + i)) * 0.018;
        obj.position.set(at.x + Math.cos(at.heading) * w.side, GROUND + bob, at.z - Math.sin(at.heading) * w.side);
        obj.rotation.set(0, at.heading + (w.speed < 0 ? Math.PI : 0), 0);
        obj.scale.setScalar(1);
        obj.updateMatrix();
        p.setMatrixAt(i, obj.matrix);
      }
      p.instanceMatrix.needsUpdate = true;
    }

    const lanes: [InstancedMesh | null, number, number, number][] = [
      [cars.current, counts.cars, 1, 2.0],
      [motos.current, counts.motos, 0, 2.7],
    ];
    for (const [mesh, n, lane, speed] of lanes) {
      if (!mesh) continue;
      const loop = layout.roadLoops[lane];
      const length = loop.reduce((s, q, i) => s + Math.hypot(loop[(i + 1) % loop.length][0] - q[0], loop[(i + 1) % loop.length][1] - q[1]), 0);
      for (let i = 0; i < n; i += 1) {
        const at = pointOnLoop(loop, (length / n) * i + speed * t);
        obj.position.set(at.x, 0.01, at.z);
        obj.rotation.set(0, at.heading, 0);
        obj.scale.setScalar(1);
        obj.updateMatrix();
        mesh.setMatrixAt(i, obj.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    // The ball: kick once per request, roll, score.
    const k = cityStore.get().kicks;
    if (k !== kicks.current) {
      kicks.current = k;
      ball.current = kick(ball.current, layout.pitch, Math.random());
    }
    const step = stepBall(ball.current, dt, layout.pitch);
    if (step.goal) markGoal();
    const moved = Math.hypot(step.ball.x - ball.current.x, step.ball.z - ball.current.z);
    const mesh = ballMesh.current;
    if (mesh) {
      if (moved > 0 && !step.goal) mesh.rotateOnWorldAxis(axis.current.set(step.ball.vz, 0, -step.ball.vx).normalize(), moved / BALL_RADIUS);
      mesh.position.set(step.ball.x, GROUND + 0.03 + BALL_RADIUS, step.ball.z);
      worldAnchors.ball.set(step.ball.x, GROUND + 0.75, step.ball.z);
    }
    ball.current = step.ball;
  });

  return (
    <>
      <instancedMesh ref={people} args={[FIGURE, materials.figure, counts.people]} frustumCulled={false} />
      <instancedMesh ref={cars} args={[CAR, materials.vehicle, counts.cars]} frustumCulled={false} />
      <instancedMesh ref={motos} args={[MOTO, materials.vehicle, counts.motos]} frustumCulled={false} />
      <mesh ref={ballMesh} material={materials.ball} castShadow>
        <sphereGeometry args={[BALL_RADIUS, 16, 12]} />
      </mesh>
      <Drone layout={layout} />
    </>
  );
}

const DRONE_BODY = new BoxGeometry(0.34, 0.08, 0.34);
const DRONE_ARM = new BoxGeometry(0.62, 0.03, 0.05);
const ROTOR = new CylinderGeometry(0.13, 0.13, 0.012, 14);
const RING = new TorusGeometry(0.2, 0.016, 6, 28);

/** The IA-ZR agent: circles the plaza, then flies to the business the visitor opens and hovers beside it. */
function Drone({ layout }: { layout: CityLayout }) {
  const group = useRef<Group>(null);
  const rotors = useRef<Mesh[]>([]);
  const time = useRef(0);
  const [materials] = useState(() => ({
    body: new MeshStandardMaterial({ color: CITY.detail, roughness: 0.5 }),
    rotor: new MeshStandardMaterial({ color: CITY.cream, roughness: 0.6 }),
    ring: new MeshBasicMaterial({ color: CITY.turquoise, toneMapped: false }),
  }));
  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    time.current += dt;
    const t = time.current;
    const hq = layout.lots.hq;
    const focused = cityStore.get().focused;
    const tx = focused ? layout.lots[focused].x + 1.6 : hq.x + Math.cos(t * 0.4) * 3.4;
    const ty = focused ? GROUND + layout.lots[focused].height + 1.5 : GROUND + hq.height + 4.2;
    const tz = focused ? layout.lots[focused].z + 1.4 : hq.z + Math.sin(t * 0.4) * 3.4;
    const k = 1 - Math.exp(-dt * 1.6);
    const px = g.position.x;
    const pz = g.position.z;
    g.position.x += (tx - g.position.x) * k;
    g.position.z += (tz - g.position.z) * k;
    g.position.y += (ty + Math.sin(t * 2.1) * 0.08 - g.position.y) * k;
    const vx = g.position.x - px;
    const vz = g.position.z - pz;
    if (Math.hypot(vx, vz) > 1e-4) g.rotation.y += (Math.atan2(vx, vz) - g.rotation.y) * 0.08;
    g.rotation.z = -vx * 2;
    for (const r of rotors.current) r.rotation.y += dt * 40;
    worldAnchors.drone.set(g.position.x, g.position.y + 0.45, g.position.z);
  });
  return (
    <group ref={group} position={[layout.lots.hq.x + 2.6, GROUND + layout.lots.hq.height + 2.4, layout.lots.hq.z]}>
      <mesh geometry={DRONE_BODY} material={materials.body} />
      <mesh geometry={DRONE_ARM} material={materials.body} rotation={[0, Math.PI / 4, 0]} />
      <mesh geometry={DRONE_ARM} material={materials.body} rotation={[0, -Math.PI / 4, 0]} />
      {[
        [0.22, 0.22],
        [-0.22, 0.22],
        [0.22, -0.22],
        [-0.22, -0.22],
      ].map(([x, z], i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) rotors.current[i] = m;
          }}
          geometry={ROTOR}
          material={materials.rotor}
          position={[x, 0.05, z]}
        />
      ))}
      <mesh geometry={RING} material={materials.ring} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} />
    </group>
  );
}

"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { BoxGeometry, Color, IcosahedronGeometry, InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry } from "three";

import type { LotId } from "@/lib/city/layout";
import { cityStore } from "@/lib/city/store";
import { CITY_BUSINESS_IDS } from "@/lib/data/city";
import type { BuiltCity } from "./build-city";
import { CITY } from "./palette";

const WINDOW = new PlaneGeometry(1, 1);
const CANOPY = new IcosahedronGeometry(0.5, 0);
const LAMP_HEAD = new BoxGeometry(0.15, 0.06, 0.15);

const DARK = new Color(CITY.window);
const WARM = new Color(CITY.windowLit);
const TURQUOISE = new Color(CITY.turquoise);
const LAMP = new Color(CITY.lamp);

/**
 * The static city (one merged mesh), its windows, tree canopies and lamp
 * heads. A transformed business lights its windows turquoise, a few per frame;
 * when all five are transformed the lamps turn turquoise too.
 */
export function CityStatic({ city }: { city: BuiltCity }) {
  const gl = useThree((s) => s.gl);
  const [materials] = useState(() => ({
    solid: new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }),
    window: new MeshBasicMaterial({ toneMapped: false }),
    canopy: new MeshStandardMaterial({ color: CITY.canopy, roughness: 0.95, flatShading: true }),
    lamp: new MeshBasicMaterial({ toneMapped: false }),
  }));
  const windows = useRef<InstancedMesh>(null);
  const trees = useRef<InstancedMesh>(null);
  const lamps = useRef<InstancedMesh>(null);
  const lit = useRef<Partial<Record<LotId, number>>>({});
  const lampsLit = useRef(0);

  useLayoutEffect(() => {
    const o = new Object3D();
    const w = windows.current;
    if (w) {
      city.windows.forEach((spec, i) => {
        o.position.set(...spec.pos);
        o.rotation.set(0, spec.rotY, 0);
        o.scale.set(spec.w, spec.h, 1);
        o.updateMatrix();
        w.setMatrixAt(i, o.matrix);
        w.setColorAt(i, spec.warm ? WARM : DARK);
      });
      w.instanceMatrix.needsUpdate = true;
      if (w.instanceColor) w.instanceColor.needsUpdate = true;
    }
    const t = trees.current;
    if (t) {
      city.trees.forEach((tree, i) => {
        o.position.set(tree.x, 0.12 + 0.5 + 0.42 * tree.s, tree.z);
        o.rotation.set(0, i * 1.7, 0);
        o.scale.setScalar(tree.s);
        o.updateMatrix();
        t.setMatrixAt(i, o.matrix);
      });
      t.instanceMatrix.needsUpdate = true;
    }
    const l = lamps.current;
    if (l) {
      city.lamps.forEach((pos, i) => {
        o.position.set(...pos);
        o.rotation.set(0, 0, 0);
        o.scale.setScalar(1);
        o.updateMatrix();
        l.setMatrixAt(i, o.matrix);
        l.setColorAt(i, LAMP);
      });
      l.instanceMatrix.needsUpdate = true;
      if (l.instanceColor) l.instanceColor.needsUpdate = true;
    }
    gl.shadowMap.needsUpdate = true;
  }, [city, gl]);

  useFrame(() => {
    const { transformed } = cityStore.get();
    const w = windows.current;
    if (w) {
      let changed = false;
      for (const id of transformed) {
        const [start, end] = city.ranges[id];
        const done = lit.current[id] ?? 0;
        if (start + done >= end) continue;
        const next = Math.min(end - start, done + 2);
        for (let i = start + done; i < start + next; i += 1) w.setColorAt(i, TURQUOISE);
        lit.current[id] = next;
        changed = true;
      }
      if (changed && w.instanceColor) w.instanceColor.needsUpdate = true;
    }
    const l = lamps.current;
    if (l && transformed.length === CITY_BUSINESS_IDS.length && lampsLit.current < city.lamps.length) {
      l.setColorAt(lampsLit.current, TURQUOISE);
      lampsLit.current += 1;
      if (l.instanceColor) l.instanceColor.needsUpdate = true;
    }
  });

  return (
    <>
      <mesh geometry={city.geometry} material={materials.solid} castShadow receiveShadow />
      <instancedMesh ref={windows} args={[WINDOW, materials.window, city.windows.length]} frustumCulled={false} />
      <instancedMesh ref={trees} args={[CANOPY, materials.canopy, city.trees.length]} castShadow frustumCulled={false} />
      <instancedMesh ref={lamps} args={[LAMP_HEAD, materials.lamp, city.lamps.length]} frustumCulled={false} />
    </>
  );
}

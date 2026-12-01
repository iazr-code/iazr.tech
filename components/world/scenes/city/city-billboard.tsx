"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { LinearFilter, LinearMipmapLinearFilter, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Texture } from "three";

import { featuredProjects } from "@/lib/data/projects";
import { portalTextureUrl } from "@/lib/world/textures";
import type { QualityTier } from "@/lib/world/quality";
import { BILLBOARD_YAW } from "./build-city";
import { CITY } from "./palette";

const SCREEN = new PlaneGeometry(3.4, 1.7);
const HOLD = 4.5;
const FADE = 0.8;

/**
 * The IA-ZR billboard cycles the nine real projects in production (the same
 * prebuilt textures as the cases viewer). Textures arrive one at a time so a
 * phone never downloads them all at once; until the first one lands the
 * screen stays dark.
 */
export function CityBillboard({ position, tier }: { position: [number, number, number]; tier: Exclude<QualityTier, "static"> }) {
  // Bottom layer: the current project. Top layer: the next one, fading in over it.
  const [materials] = useState(() => [
    new MeshBasicMaterial({ color: CITY.detail, toneMapped: false }),
    new MeshBasicMaterial({ color: "#ffffff", toneMapped: false, transparent: true, opacity: 0 }),
  ]);
  const textures = useRef<Texture[]>([]);
  const state = useRef({ index: 0, since: 0 });

  useEffect(() => {
    let alive = true;
    const size = tier === "high" ? 1024 : 512;
    const ids = featuredProjects.slice(0, tier === "low" ? 3 : featuredProjects.length).map((p) => p.id);
    const loaded = textures.current;
    const load = async () => {
      for (const id of ids) {
        try {
          const res = await fetch(portalTextureUrl(id, size));
          if (!res.ok) continue;
          const bitmap = await createImageBitmap(await res.blob(), { imageOrientation: "flipY" });
          if (!alive) {
            bitmap.close();
            return;
          }
          const texture = new Texture(bitmap);
          texture.flipY = false;
          texture.colorSpace = SRGBColorSpace;
          texture.minFilter = LinearMipmapLinearFilter;
          texture.magFilter = LinearFilter;
          texture.needsUpdate = true;
          loaded.push(texture);
          if (loaded.length === 1) {
            materials[0].map = texture;
            materials[0].color.set("#ffffff");
            materials[0].needsUpdate = true;
          }
        } catch {
          // A missing texture just leaves the billboard on the ones that loaded.
        }
        await new Promise((r) => setTimeout(r, 900));
      }
    };
    void load();
    return () => {
      alive = false;
      loaded.forEach((t) => t.dispose());
      loaded.length = 0;
    };
  }, [materials, tier]);

  useFrame((_, delta) => {
    const list = textures.current;
    if (list.length < 2) return;
    const s = state.current;
    s.since += Math.min(delta, 0.05);
    const bottom = materials[0];
    const top = materials[1];
    if (s.since <= HOLD) {
      top.opacity = 0;
      return;
    }
    const next = list[(s.index + 1) % list.length];
    if (top.map !== next) {
      top.map = next;
      top.needsUpdate = true;
    }
    const k = Math.min(1, (s.since - HOLD) / FADE);
    top.opacity = k;
    if (k >= 1) {
      bottom.map = next;
      bottom.needsUpdate = true;
      top.opacity = 0;
      s.index = (s.index + 1) % list.length;
      s.since = 0;
    }
  });

  return (
    <group position={position} rotation={[0, BILLBOARD_YAW, 0]}>
      <mesh geometry={SCREEN} material={materials[0]} renderOrder={1} />
      <mesh geometry={SCREEN} material={materials[1]} position={[0, 0, 0.004]} renderOrder={2} />
    </group>
  );
}

"use client";

import { lazy, Suspense, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";

import { importWithRetry } from "@/lib/lazy";
import { frameState } from "@/lib/world/frames";
import { ChunkBoundary } from "@/components/site/chunk-boundary";
import { ProjectPortals } from "@/components/world/scenes/project-portals";

// The city is only on the home: its code loads when a city frame first appears.
const CityScene = lazy(() => importWithRetry(() => import("@/components/world/scenes/city/city-scene")));

/** Mounts the city while a `[data-world-frame="city"]` box exists on the page. */
function CityMount() {
  const [present, setPresent] = useState(false);
  const last = useRef(false);
  useFrame(() => {
    const has = Boolean(frameState.rects.city);
    if (has !== last.current) {
      last.current = has;
      setPresent(has);
    }
  });
  if (!present) return null;
  return (
    <ChunkBoundary fallback={() => null}>
      <Suspense fallback={null}>
        <CityScene />
      </Suspense>
    </ChunkBoundary>
  );
}

/**
 * The world's scenes. Each one lives inside its own DOM frame: the MiPyme
 * city in the home hero (its own scene and camera), the case screens inside
 * the cases frame on /proyectos.
 */
export function WorldScenes() {
  return (
    <>
      <CityMount />
      <ProjectPortals />
    </>
  );
}

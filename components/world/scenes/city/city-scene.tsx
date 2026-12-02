"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal, useFrame, useThree } from "@react-three/fiber";
import { NeutralToneMapping, PCFShadowMap, PerspectiveCamera, Scene, Vector3 } from "three";

import { registerFramePortal } from "@/lib/world/frame-portals";
import { frameState } from "@/lib/world/frames";
import { getTier, useTier } from "@/lib/world/tier-store";
import type { QualityTier } from "@/lib/world/quality";
import { cityLayout } from "@/lib/city/layout";
import { CITY_FOV, focusPose, overviewPose } from "@/lib/city/camera";
import { cityStore } from "@/lib/city/store";
import { cityScreen } from "@/lib/city/screen";
import { CITY_BUSINESS_IDS } from "@/lib/data/city";
import { buildCity, GROUND } from "./build-city";
import { worldAnchors } from "./anchors";
import { CityStatic } from "./city-static";
import { CityLife } from "./city-life";
import { CityBillboard } from "./city-billboard";
import { CityEffects, CityHighlight } from "./city-effects";

const layout = cityLayout();
/** Below this frame width the panel is a bottom sheet, so the camera lifts the business instead of pushing it left. */
const SIDE_MIN_WIDTH = 760;

type LiveTier = Exclude<QualityTier, "static">;

/**
 * The hero city: its own scene and camera, drawn by the frame renderer into
 * `[data-world-frame="city"]`. The camera flies between the overview and the
 * business the visitor opens; anchors are projected for the DOM pins; the
 * first frames hand the hero over from its poster to the live city.
 */
export default function CityScene() {
  const gl = useThree((s) => s.gl);
  const tier = useTier();
  const [scene] = useState(() => new Scene());
  const [camera] = useState(() => new PerspectiveCamera(CITY_FOV, 1.6, 1, 300));
  // Decided once: the shadow map is static, so it costs a texture lookup, not a pass per frame.
  const [shadows] = useState(() => getTier() !== "low");

  useLayoutEffect(() => {
    gl.shadowMap.enabled = shadows;
    gl.shadowMap.type = PCFShadowMap;
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    return () => {
      gl.shadowMap.enabled = false;
      gl.shadowMap.autoUpdate = true;
    };
  }, [gl, shadows]);

  useEffect(() => registerFramePortal("city", { scene, camera, toneMapping: NeutralToneMapping }), [scene, camera]);

  const live: LiveTier = tier === "static" ? "low" : tier;
  return createPortal(<CityWorld camera={camera} tier={live} shadows={shadows} />, scene, { camera });
}

function CityWorld({ camera, tier, shadows }: { camera: PerspectiveCamera; tier: LiveTier; shadows: boolean }) {
  const [city] = useState(() => buildCity(layout));
  const pos = useRef(new Vector3());
  const target = useRef(new Vector3());
  const wantPos = useRef(new Vector3());
  const wantTarget = useRef(new Vector3());
  const scratch = useRef(new Vector3());
  const placed = useRef(false);
  const frames = useRef(0);
  const clock = useRef(0);

  useEffect(
    () => () => {
      cityScreen.live = false;
      cityScreen.anchors = {};
      document.querySelector("[data-world-frame='hero']")?.removeAttribute("data-gl-ready");
    },
    []
  );

  useFrame((_, delta) => {
    const rect = frameState.rects.city;
    if (!rect || rect.w < 2 || rect.h < 2) return;
    const dt = Math.min(delta, 0.05);
    clock.current += dt;

    const aspect = rect.w / rect.h;
    if (Math.abs(camera.aspect - aspect) > 1e-3) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    }
    const { focused } = cityStore.get();
    const pose = focused ? focusPose(layout.lots[focused], aspect, rect.w >= SIDE_MIN_WIDTH ? "side" : "sheet") : overviewPose(aspect, layout.plate);
    wantPos.current.set(pose.position[0], pose.position[1], pose.position[2]);
    wantTarget.current.set(pose.target[0], pose.target[1], pose.target[2]);
    if (!focused) {
      // Idle drift: the overview turns a few degrees around its target and back.
      const a = Math.sin(clock.current * 0.16) * 0.05;
      const dx = wantPos.current.x - wantTarget.current.x;
      const dz = wantPos.current.z - wantTarget.current.z;
      wantPos.current.x = wantTarget.current.x + dx * Math.cos(a) - dz * Math.sin(a);
      wantPos.current.z = wantTarget.current.z + dx * Math.sin(a) + dz * Math.cos(a);
    }
    if (!placed.current) {
      pos.current.copy(wantPos.current);
      target.current.copy(wantTarget.current);
      placed.current = true;
    }
    const k = 1 - Math.exp(-dt * 2.4);
    pos.current.lerp(wantPos.current, k);
    target.current.lerp(wantTarget.current, k);
    camera.position.copy(pos.current);
    camera.lookAt(target.current);
    camera.updateMatrixWorld();

    const project = (id: string, x: number, y: number, z: number) => {
      const v = scratch.current.set(x, y, z).project(camera);
      const a = cityScreen.anchors[id] ?? (cityScreen.anchors[id] = { x: 0, y: 0, visible: false });
      a.x = ((v.x + 1) / 2) * rect.w;
      a.y = ((1 - v.y) / 2) * rect.h;
      a.visible = v.z < 1 && Math.abs(v.x) < 1.04 && Math.abs(v.y) < 1.04;
    };
    for (const id of CITY_BUSINESS_IDS) {
      const lot = layout.lots[id];
      project(id, lot.x, GROUND + lot.height + 0.55, lot.z);
    }
    project("hq", city.billboard[0], city.billboard[1] + 1.25, city.billboard[2]);
    project("drone", worldAnchors.drone.x, worldAnchors.drone.y, worldAnchors.drone.z);
    project("ball", worldAnchors.ball.x, worldAnchors.ball.y, worldAnchors.ball.z);

    frames.current += 1;
    if (frames.current === 3) {
      cityScreen.live = true;
      document.querySelector("[data-world-frame='hero']")?.setAttribute("data-gl-ready", "");
    }
  });

  return (
    <>
      <hemisphereLight args={["#FFF8EC", "#3A332B", 2.1]} />
      {/* A soft fill from the right keeps the faces away from the key light marfil, not brown. */}
      <directionalLight position={[22, 14, -4]} intensity={0.55} color="#F4EBDD" />
      <directionalLight
        castShadow={shadows}
        position={[-16, 28, 14]}
        intensity={2.8}
        color="#FFF4E0"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-near={8}
        shadow-camera-far={70}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      />
      <CityStatic city={city} />
      <CityBillboard position={city.billboard} tier={tier} />
      <CityLife layout={layout} tier={tier} />
      <CityEffects layout={layout} />
      <CityHighlight layout={layout} />
    </>
  );
}

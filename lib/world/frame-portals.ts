import type { Camera, Scene, ToneMapping } from "three";

/**
 * A frame portal: a scene with its own camera that the frame renderer draws
 * into one `[data-world-frame]` box instead of the shared scene. The hero
 * city uses it to fly its camera without moving the planes that other frames
 * align with their DOM boxes.
 */
export type FramePortal = { scene: Scene; camera: Camera; toneMapping?: ToneMapping };

export const framePortals = new Map<string, FramePortal>();

/** Registers a portal for a frame id; the returned function removes it (only if it is still the same one). */
export function registerFramePortal(frameId: string, portal: FramePortal): () => void {
  framePortals.set(frameId, portal);
  return () => {
    if (framePortals.get(frameId) === portal) framePortals.delete(frameId);
  };
}

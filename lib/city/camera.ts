import type { Lot } from "@/lib/city/layout";

/**
 * Camera poses for the hero city. A pose is a position and the point it
 * looks at. The overview frames the whole plate; a focus pose frames one
 * business and shifts it off centre so the panel never covers it: left of
 * centre beside the desktop side card, above centre over the phone sheet.
 */

export type Vec3 = [number, number, number];
export type Pose = { position: Vec3; target: Vec3 };
export type FocusLayout = "side" | "sheet";

export const CITY_FOV = 30;

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Distance at which a sphere of `radius` fills the narrower field of view. */
export function fitDistance(radius: number, fovDeg: number, aspect: number): number {
  const v = rad(fovDeg);
  const h = 2 * Math.atan(Math.tan(v / 2) * aspect);
  return radius / Math.sin(Math.min(v, h) / 2);
}

/** A point at `distance` from `target`, `yaw` degrees from +z toward +x, `pitch` degrees above the ground. */
export function orbit(target: Vec3, distance: number, yawDeg: number, pitchDeg: number): Vec3 {
  const yaw = rad(yawDeg);
  const pitch = rad(pitchDeg);
  return [
    target[0] + distance * Math.cos(pitch) * Math.sin(yaw),
    target[1] + distance * Math.sin(pitch),
    target[2] + distance * Math.cos(pitch) * Math.cos(yaw),
  ];
}

/** Right and up vectors of a camera at `position` looking at `target` (world up is +y). */
export function cameraBasis(position: Vec3, target: Vec3): { right: Vec3; up: Vec3 } {
  const f = [target[0] - position[0], target[1] - position[1], target[2] - position[2]];
  const fl = Math.hypot(f[0], f[1], f[2]) || 1;
  const fwd = [f[0] / fl, f[1] / fl, f[2] / fl];
  const rl = Math.hypot(fwd[2], fwd[0]) || 1;
  const right: Vec3 = [-fwd[2] / rl, 0, fwd[0] / rl];
  const up: Vec3 = [
    right[1] * fwd[2] - right[2] * fwd[1],
    right[2] * fwd[0] - right[0] * fwd[2],
    right[0] * fwd[1] - right[1] * fwd[0],
  ];
  return { right, up };
}

/** The whole city. Portrait screens turn the plate a little less and look down a little more. */
export function overviewPose(aspect: number, plateHalf: number): Pose {
  const portrait = aspect < 1;
  // Landscape: the target slides toward the camera so the plate sits higher, clear of the chips.
  const target: Vec3 = portrait ? [1.3, 0.4, 2.4] : [1.1, 0.4, 1.1];
  const distance = fitDistance(plateHalf * (portrait ? 1.06 : 1.26), CITY_FOV, aspect);
  return { position: orbit(target, distance, portrait ? 38 : 45, portrait ? 54 : 47), target };
}

/** One business, with room above it for its effects, shifted away from the panel. */
export function focusPose(lot: Lot, aspect: number, layout: FocusLayout): Pose {
  const base: Vec3 = [lot.x, lot.height * 0.45, lot.z];
  const radius = Math.max(lot.w, lot.d, lot.height) * 0.75 + 2.4;
  const position = orbit(base, fitDistance(radius, CITY_FOV, aspect), 42, 34);
  const { right, up } = cameraBasis(position, base);
  // The bottom sheet covers more of the frame than the side card, so the business climbs higher.
  const shift = radius * (layout === "sheet" ? 0.85 : 0.5);
  const offset: Vec3 = layout === "side" ? [right[0] * shift, right[1] * shift, right[2] * shift] : [-up[0] * shift, -up[1] * shift, -up[2] * shift];
  return {
    position: [position[0] + offset[0], position[1] + offset[1], position[2] + offset[2]],
    target: [base[0] + offset[0], base[1] + offset[1], base[2] + offset[2]],
  };
}

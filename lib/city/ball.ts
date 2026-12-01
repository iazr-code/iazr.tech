import type { Rect2 } from "@/lib/city/layout";

/**
 * The ball on the barrio pitch: a few lines of 2D physics on the ground plane
 * (rolling friction, bounces off the lines, goals at both ends). No physics
 * engine: the city only needs a ball that feels right when it is kicked.
 */

export type Ball = { x: number; z: number; vx: number; vz: number };
export type GoalSide = "left" | "right";

export const BALL_RADIUS = 0.18;
const FRICTION = 1.1;
const RESTITUTION = 0.7;
const REST_SPEED = 0.05;

/** Width of each goal mouth along z. */
export const goalMouth = (pitch: Rect2) => pitch.d * 0.36;

export function stepBall(ball: Ball, dt: number, pitch: Rect2): { ball: Ball; goal: GoalSide | null } {
  const decay = Math.exp(-FRICTION * dt);
  let x = ball.x + ball.vx * dt;
  let z = ball.z + ball.vz * dt;
  let vx = ball.vx * decay;
  let vz = ball.vz * decay;
  const halfW = pitch.w / 2 - BALL_RADIUS;
  const halfD = pitch.d / 2 - BALL_RADIUS;

  if (Math.abs(z - pitch.z) > halfD) {
    z = pitch.z + Math.sign(z - pitch.z) * halfD;
    vz = -vz * RESTITUTION;
  }
  if (Math.abs(x - pitch.x) > halfW) {
    if (Math.abs(z - pitch.z) < goalMouth(pitch) / 2) {
      return { ball: { x: pitch.x, z: pitch.z, vx: 0, vz: 0 }, goal: x > pitch.x ? "right" : "left" };
    }
    x = pitch.x + Math.sign(x - pitch.x) * halfW;
    vx = -vx * RESTITUTION;
  }
  if (Math.hypot(vx, vz) < REST_SPEED) {
    vx = 0;
    vz = 0;
  }
  return { ball: { x, z, vx, vz }, goal: null };
}

/** A kick toward the farther goal, aimed somewhere inside its mouth (`rand` in 0..1 picks where and how hard). */
export function kick(ball: Ball, pitch: Rect2, rand: number): Ball {
  const goalX = ball.x < pitch.x ? pitch.x + pitch.w / 2 : pitch.x - pitch.w / 2;
  const aimZ = pitch.z + (rand - 0.5) * goalMouth(pitch) * 0.9;
  const dx = goalX - ball.x;
  const dz = aimZ - ball.z;
  const len = Math.hypot(dx, dz) || 1;
  const speed = 5 + rand * 2;
  return { ...ball, vx: (dx / len) * speed, vz: (dz / len) * speed };
}

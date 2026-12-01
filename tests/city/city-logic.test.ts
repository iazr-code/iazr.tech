import { beforeEach, describe, expect, it } from "vitest";

import { cityLayout, type Rect2 } from "@/lib/city/layout";
import { CITY_FOV, fitDistance, focusPose, overviewPose, type Pose } from "@/lib/city/camera";
import { kick, stepBall, type Ball } from "@/lib/city/ball";
import { cityStore, closeCity, markGoal, openCityBusiness, requestKick } from "@/lib/city/store";
import { CITY_BUSINESS_IDS } from "@/lib/data/city";

const overlaps = (a: Rect2, b: Rect2) =>
  Math.abs(a.x - b.x) * 2 < a.w + b.w - 1e-6 && Math.abs(a.z - b.z) * 2 < a.d + b.d - 1e-6;
const inside = (inner: Rect2, outer: Rect2) =>
  inner.x - inner.w / 2 >= outer.x - outer.w / 2 - 1e-6 &&
  inner.x + inner.w / 2 <= outer.x + outer.w / 2 + 1e-6 &&
  inner.z - inner.d / 2 >= outer.z - outer.d / 2 - 1e-6 &&
  inner.z + inner.d / 2 <= outer.z + outer.d / 2 + 1e-6;

describe("city layout", () => {
  const layout = cityLayout();
  const plate: Rect2 = { x: 0, z: 0, w: layout.plate * 2, d: layout.plate * 2 };

  it("is the same city every time for the same seed", () => {
    expect(cityLayout(7)).toEqual(cityLayout(7));
    expect(cityLayout(8).fillers).not.toEqual(cityLayout(7).fillers);
  });

  it("puts every business and the IA-ZR building on the plate, inside a block", () => {
    for (const id of [...CITY_BUSINESS_IDS, "hq"] as const) {
      const lot = layout.lots[id];
      expect(inside(lot, plate), id).toBe(true);
      expect(layout.blocks.some((b) => inside(lot, b)), id).toBe(true);
    }
  });

  it("never lets two buildings overlap", () => {
    const all: Rect2[] = [...Object.values(layout.lots), ...layout.fillers, layout.pitch];
    for (let i = 0; i < all.length; i += 1) for (let j = i + 1; j < all.length; j += 1) expect(overlaps(all[i], all[j]), `${i}-${j}`).toBe(false);
  });

  it("gives people closed sidewalk loops on the plate", () => {
    expect(layout.walkLoops.length).toBeGreaterThan(0);
    for (const loop of layout.walkLoops) {
      expect(loop.length).toBeGreaterThanOrEqual(4);
      for (const [x, z] of loop) expect(Math.abs(x) <= layout.plate && Math.abs(z) <= layout.plate).toBe(true);
    }
  });
});

/** Camera basis for a pose: right and up vectors in world space. */
function basis(p: Pose) {
  const f = p.target.map((t, i) => t - p.position[i]);
  const fl = Math.hypot(...f);
  const fwd = f.map((v) => v / fl);
  const right = [fwd[2] * 1 - 0, 0, -(fwd[0] * 1)].map((v) => v * -1);
  const rl = Math.hypot(...right);
  const r = right.map((v) => v / rl);
  const up = [r[1] * fwd[2] - r[2] * fwd[1], r[2] * fwd[0] - r[0] * fwd[2], r[0] * fwd[1] - r[1] * fwd[0]];
  return { fwd, right: r, up };
}
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

describe("city camera", () => {
  const layout = cityLayout();

  it("backs away further on a portrait screen", () => {
    expect(fitDistance(10, CITY_FOV, 0.5)).toBeGreaterThan(fitDistance(10, CITY_FOV, 1.6));
  });

  it("looks down on the whole plate from above", () => {
    const p = overviewPose(1.6, layout.plate);
    expect(p.position[1]).toBeGreaterThan(0);
    expect(Math.hypot(p.target[0], p.target[2])).toBeLessThan(layout.plate);
  });

  it("frames a business left of centre beside a side panel, and above centre over a bottom sheet", () => {
    const lot = layout.lots.restaurante;
    const centre = [lot.x, lot.height / 2, lot.z];
    const side = focusPose(lot, 1.6, "side");
    const { right } = basis(side);
    expect(dot(centre.map((v, i) => v - side.target[i]), right)).toBeLessThan(0);
    const sheet = focusPose(lot, 0.46, "sheet");
    const { up } = basis(sheet);
    expect(dot(centre.map((v, i) => v - sheet.target[i]), up)).toBeGreaterThan(0);
  });
});

describe("city ball", () => {
  const pitch: Rect2 = { x: 0, z: 0, w: 8, d: 5 };

  it("rolls to a stop", () => {
    let ball: Ball = { x: -2, z: 0.3, vx: 1.2, vz: 0.4 };
    for (let i = 0; i < 600; i += 1) ball = stepBall(ball, 1 / 60, pitch).ball;
    expect(Math.hypot(ball.vx, ball.vz)).toBe(0);
  });

  it("scores when it crosses an end line inside the goal mouth, then returns to the centre spot", () => {
    let ball: Ball = { x: 3.5, z: 0, vx: 8, vz: 0 };
    let goal: string | null = null;
    for (let i = 0; i < 60 && !goal; i += 1) ({ ball, goal } = stepBall(ball, 1 / 60, pitch));
    expect(goal).toBe("right");
    expect(ball).toEqual({ x: 0, z: 0, vx: 0, vz: 0 });
  });

  it("bounces off a side line and stays on the pitch", () => {
    let ball: Ball = { x: 0, z: 2.2, vx: 0, vz: 3 };
    for (let i = 0; i < 20; i += 1) ball = stepBall(ball, 1 / 60, pitch).ball;
    expect(ball.vz).toBeLessThan(0);
    expect(Math.abs(ball.z)).toBeLessThanOrEqual(2.5);
  });

  it("kicks toward the farther goal", () => {
    expect(kick({ x: -2, z: 0, vx: 0, vz: 0 }, pitch, 0.5).vx).toBeGreaterThan(0);
    expect(kick({ x: 2, z: 0, vx: 0, vz: 0 }, pitch, 0.5).vx).toBeLessThan(0);
  });
});

describe("city store", () => {
  beforeEach(() => cityStore.set({ focused: null, transformed: [], goals: 0, kicks: 0 }));

  it("marks a business transformed the first time it opens", () => {
    openCityBusiness("taller");
    openCityBusiness("taller");
    expect(cityStore.get().focused).toBe("taller");
    expect(cityStore.get().transformed).toEqual(["taller"]);
  });

  it("keeps the transformation after closing", () => {
    openCityBusiness("tienda");
    closeCity();
    expect(cityStore.get().focused).toBeNull();
    expect(cityStore.get().transformed).toEqual(["tienda"]);
  });

  it("counts goals and kick requests", () => {
    requestKick();
    markGoal();
    expect(cityStore.get().kicks).toBe(1);
    expect(cityStore.get().goals).toBe(1);
  });
});

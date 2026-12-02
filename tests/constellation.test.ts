import { describe, expect, it } from "vitest";

import { CENTER, MAP, MAP_NAMES, NODE_RADIUS, OBJECTIVES, SATELLITE_ROWS, SPREAD, UNIT_RING, objectiveUnits, placeUnits } from "@/lib/constellation";
import { constellationView } from "@/lib/data/views";
import { serviceById, services } from "@/lib/data/servicesCatalog";
import { units } from "@/lib/data/units";

/** The angle of a point on an ellipse, back from its coordinates (degrees). */
const angleOf = (p: { x: number; y: number }, r: { rx: number; ry: number }) => (Math.atan2((p.y - CENTER.y) / r.ry, (p.x - CENTER.x) / r.rx) * 180) / Math.PI;
const gap = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const inside = (p: { x: number; y: number }, margin: number) => p.x >= margin && p.x <= MAP.width - margin && p.y >= margin && p.y <= MAP.height - margin;

describe("service constellation", () => {
  const counts = units.map((u) => services.filter((s) => s.unitId === u.id).length);
  const placed = placeUnits(counts);

  it("places the nine units evenly on the ring, the first at the top", () => {
    expect(placed).toHaveLength(9);
    expect(placed[0].x).toBe(CENTER.x);
    expect(placed[0].y).toBeLessThan(CENTER.y);
    for (let i = 0; i < placed.length; i++) {
      const next = placed[(i + 1) % placed.length];
      expect(gap(angleOf(placed[i], UNIT_RING), angleOf(next, UNIT_RING))).toBeCloseTo(40, 0);
    }
  });

  it("gives every service a satellite on its own unit's arc, inside the map", () => {
    placed.forEach((u, i) => {
      expect(u.satellites).toHaveLength(counts[i]);
      for (const s of u.satellites) {
        expect(inside(s, 8), `${units[i].id} ${s.x},${s.y}`).toBe(true);
        const row = SATELLITE_ROWS.find((r) => Math.abs(((s.x - CENTER.x) / r.rx) ** 2 + ((s.y - CENTER.y) / r.ry) ** 2 - 1) < 0.01);
        expect(row, `${units[i].id} off its rows`).toBeTruthy();
        expect(gap(angleOf(s, row!), u.angle)).toBeLessThanOrEqual(SPREAD + 0.5);
      }
    });
    expect(placed.reduce((n, u) => n + u.satellites.length, 0)).toBe(services.length);
  });

  it("anchors each label just off its node, on the core's side, inside the map", () => {
    for (const u of placed) {
      expect(inside(u.label, 40)).toBe(true);
      expect(Math.hypot(u.label.x - u.x, u.label.y - u.y)).toBeGreaterThan(NODE_RADIUS);
      expect(Math.hypot(u.label.x - CENTER.x, u.label.y - CENTER.y)).toBeLessThan(Math.hypot(u.x - CENTER.x, u.y - CENTER.y));
    }
    // The ring reads clockwise from the top: under, under, beside ×2, over ×2, beside ×2, under.
    expect(placed.map((u) => u.label.anchor)).toEqual(["below", "below", "end", "end", "above", "above", "start", "start", "below"]);
  });

  it("gives every unit a one-line map name", () => {
    for (const u of units) {
      for (const name of [MAP_NAMES[u.id].es, MAP_NAMES[u.id].en]) expect(name.length, u.id).toBeLessThanOrEqual(20);
    }
  });

  it("maps six objectives to real services that together reach all nine units", () => {
    expect(OBJECTIVES).toHaveLength(6);
    for (const o of OBJECTIVES) {
      expect(o.label.es && o.label.en).toBeTruthy();
      for (const id of o.services) expect(serviceById(id), `${o.id}: ${id}`).toBeTruthy();
      for (const id of objectiveUnits(o)) expect(units.some((u) => u.id === id)).toBe(true);
    }
    expect(new Set(OBJECTIVES.flatMap(objectiveUnits)).size).toBe(9);
  });

  it("builds a view with every service, its sheet and its real price", () => {
    const view = constellationView("es");
    expect(view.units).toHaveLength(9);
    const all = view.units.flatMap((u) => u.services);
    expect(all).toHaveLength(services.length);
    for (const v of all) {
      const s = serviceById(v.id)!;
      expect(v.href).toBe(`/es/servicios/${s.id}`);
      expect(v.priceCop).toBe(s.tariffId === null ? null : s.startingPriceCop);
    }
    expect(view.objectives.map((o) => o.label)).toContain("Vender más");
  });
});

/**
 * Sample data for the BI dashboard demo: a fictional company, generated from a
 * fixed seed so every visitor sees the same figures. Nothing here describes a
 * real client; the page labels it "Simulación · datos de ejemplo".
 */

export const REGIONS = ["norte", "centro", "sur"] as const;
export const CHANNELS = ["whatsapp", "web", "tienda", "referidos"] as const;
export type Region = (typeof REGIONS)[number];
export type Channel = (typeof CHANNELS)[number];

export type MonthRow = { index: number; region: Region; sales: number; cost: number; orders: number; newCustomers: number; byChannel: Record<Channel, number> };

/** Deterministic PRNG (mulberry32). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BASE: Record<Region, number> = { norte: 46_000_000, centro: 72_000_000, sur: 38_000_000 };
const SHARE: Record<Channel, number> = { whatsapp: 0.38, web: 0.27, tienda: 0.23, referidos: 0.12 };

/** 24 months × 3 regions. Month 0 is the oldest. */
export function sampleData(): MonthRow[] {
  const r = rng(20261126);
  const rows: MonthRow[] = [];
  for (let m = 0; m < 24; m += 1) {
    const season = 1 + 0.12 * Math.sin(((m % 12) / 12) * Math.PI * 2 - 1.2) + (m % 12 === 11 ? 0.22 : 0);
    const growth = 1 + m * 0.012;
    for (const region of REGIONS) {
      const sales = Math.round((BASE[region] * season * growth * (0.92 + r() * 0.16)) / 10_000) * 10_000;
      const cost = Math.round(sales * (0.58 + r() * 0.06));
      const ticket = 185_000 + r() * 40_000;
      const orders = Math.round(sales / ticket);
      const newCustomers = Math.round(orders * (0.18 + r() * 0.08));
      const raw = CHANNELS.map((c) => SHARE[c] * (0.85 + r() * 0.3));
      const total = raw.reduce((a, b) => a + b, 0);
      const byChannel = Object.fromEntries(CHANNELS.map((c, i) => [c, Math.round((sales * raw[i]) / total)])) as Record<Channel, number>;
      rows.push({ index: m, region, sales, cost, orders, newCustomers, byChannel });
    }
  }
  return rows;
}

export type Slice = {
  months: Array<{ index: number; sales: number; orders: number; margin: number }>;
  sales: number;
  margin: number;
  ticket: number;
  newCustomers: number;
  byChannel: Array<{ channel: Channel; sales: number }>;
};

/** The last `span` months for a region ("all" sums the three), and the same span just before it. */
export function slice(rows: MonthRow[], span: 6 | 12, region: Region | "all"): { current: Slice; previous: Slice } {
  const pick = (from: number, to: number): Slice => {
    const months: Slice["months"] = [];
    const ch: Record<Channel, number> = { whatsapp: 0, web: 0, tienda: 0, referidos: 0 };
    let sales = 0;
    let cost = 0;
    let orders = 0;
    let newCustomers = 0;
    for (let m = from; m < to; m += 1) {
      const rs = rows.filter((x) => x.index === m && (region === "all" || x.region === region));
      const s = rs.reduce((a, x) => a + x.sales, 0);
      const c = rs.reduce((a, x) => a + x.cost, 0);
      const o = rs.reduce((a, x) => a + x.orders, 0);
      months.push({ index: m, sales: s, orders: o, margin: s ? (s - c) / s : 0 });
      sales += s;
      cost += c;
      orders += o;
      newCustomers += rs.reduce((a, x) => a + x.newCustomers, 0);
      for (const x of rs) for (const k of CHANNELS) ch[k] += x.byChannel[k];
    }
    return {
      months,
      sales,
      margin: sales ? (sales - cost) / sales : 0,
      ticket: orders ? sales / orders : 0,
      newCustomers,
      byChannel: CHANNELS.map((channel) => ({ channel, sales: ch[channel] })).sort((a, b) => b.sales - a.sales),
    };
  };
  return { current: pick(24 - span, 24), previous: pick(24 - 2 * span, 24 - span) };
}

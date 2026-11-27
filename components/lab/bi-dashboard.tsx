"use client";

import { useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import { REGIONS, sampleData, slice, type Channel, type Region } from "@/lib/lab/bi-sample";
import { cn } from "@/lib/utils";

const DATA = sampleData();

const T = {
  es: {
    period: "Periodo",
    m6: "6 meses",
    m12: "12 meses",
    region: "Región",
    all: "Todas",
    regions: { norte: "Norte", centro: "Centro", sur: "Sur" } as Record<Region, string>,
    channels: { whatsapp: "WhatsApp", web: "Sitio web", tienda: "Punto de venta", referidos: "Referidos" } as Record<Channel, string>,
    sales: "Ventas",
    margin: "Margen bruto",
    ticket: "Ticket promedio",
    customers: "Clientes nuevos",
    vs: "vs. periodo anterior",
    monthly: "Ventas por mes",
    byChannel: "Ventas por canal",
    month: "Mes",
    orders: "Pedidos",
    table: "Ver como tabla",
    chart: "Ver como gráfico",
    sample: "Simulación · datos de ejemplo de una empresa ficticia",
  },
  en: {
    period: "Period",
    m6: "6 months",
    m12: "12 months",
    region: "Region",
    all: "All",
    regions: { norte: "North", centro: "Centre", sur: "South" } as Record<Region, string>,
    channels: { whatsapp: "WhatsApp", web: "Website", tienda: "Point of sale", referidos: "Referrals" } as Record<Channel, string>,
    sales: "Sales",
    margin: "Gross margin",
    ticket: "Average ticket",
    customers: "New customers",
    vs: "vs. previous period",
    monthly: "Sales by month",
    byChannel: "Sales by channel",
    month: "Month",
    orders: "Orders",
    table: "View as table",
    chart: "View as chart",
    sample: "Simulation · sample data from a fictional company",
  },
};

/** An executive dashboard over fictional sample data: one filter row, four stat tiles, two single-series charts and a table view. */
export function BiDashboard({ locale }: { locale: Locale }) {
  const t = T[locale];
  const [span, setSpan] = useState<6 | 12>(12);
  const [region, setRegion] = useState<Region | "all">("all");
  const [asTable, setAsTable] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const { current, previous } = slice(DATA, span, region);

  const tag = locale === "es" ? "es-CO" : "en-US";
  const num = (v: number, digits = 0) => new Intl.NumberFormat(tag, { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(v);
  const full = (v: number) => `$ ${num(v)}`;
  // Millions read as "$ 2.292 M" (es) or "$2.29B" / "$187M" (en); anything smaller in full.
  const money = (v: number) => {
    if (Math.abs(v) < 1_000_000) return full(v);
    if (locale === "es") return `$ ${num(v / 1_000_000, v < 100_000_000 ? 1 : 0)} M`;
    return v >= 1_000_000_000 ? `$${num(v / 1_000_000_000, 2)}B` : `$${num(v / 1_000_000, v < 100_000_000 ? 1 : 0)}M`;
  };
  const pct = (v: number) => `${new Intl.NumberFormat(tag, { maximumFractionDigits: 1 }).format(v * 100)} %`;
  const monthName = (i: number) => new Intl.DateTimeFormat(tag, { month: "short" }).format(new Date(2026, i % 12, 1));

  const delta = (cur: number, prev: number) => (prev ? (cur - prev) / prev : 0);
  const tiles = [
    { label: t.sales, value: money(current.sales), d: delta(current.sales, previous.sales) },
    { label: t.margin, value: pct(current.margin), d: current.margin - previous.margin, points: true },
    { label: t.ticket, value: money(current.ticket), d: delta(current.ticket, previous.ticket) },
    { label: t.customers, value: new Intl.NumberFormat(tag).format(current.newCustomers), d: delta(current.newCustomers, previous.newCustomers) },
  ];

  const max = Math.max(...current.months.map((m) => m.sales));
  const top = Math.ceil(max / 50_000_000) * 50_000_000;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * top);
  const chMax = Math.max(...current.byChannel.map((c) => c.sales));

  return (
    <div>
      <div className="filters">
        <div className="filter">
          <span className="filter__label">{t.period}</span>
          <div className="seg seg--light" role="radiogroup" aria-label={t.period}>
            {([6, 12] as const).map((s) => (
              <button key={s} type="button" role="radio" aria-checked={span === s} onClick={() => setSpan(s)} className="seg__item">
                {s === 6 ? t.m6 : t.m12}
              </button>
            ))}
          </div>
        </div>
        <label className="filter">
          <span className="filter__label">{t.region}</span>
          <select value={region} onChange={(e) => setRegion(e.target.value as Region | "all")} className="filter__select">
            <option value="all">{t.all}</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {t.regions[r]}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn--secondary ml-auto self-end" onClick={() => setAsTable((v) => !v)} aria-pressed={asTable}>
          {asTable ? t.chart : t.table}
        </button>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((x, i) => {
          const up = x.d >= 0;
          const Icon = up ? ArrowUpRight : ArrowDownRight;
          return (
            <li key={x.label} className={cn("sheet-block !p-5", (i === 0 || i === tiles.length - 1) && "max-sm:col-span-2")}>
              <p className="text-[14px] text-muted-foreground">{x.label}</p>
              <p className={cn("mt-1 whitespace-nowrap font-semibold leading-tight tracking-[-0.02em]", i === 0 ? "text-[clamp(36px,3vw,48px)]" : "text-[clamp(22px,2vw,30px)]")}>{x.value}</p>
              <p className="mt-2 flex items-center gap-1 text-[13px] text-muted-foreground">
                <Icon className={cn("size-4", up ? "text-success" : "text-destructive")} aria-hidden="true" />
                <span className="font-medium text-foreground">
                  {up ? "+" : "−"}
                  {x.points ? `${new Intl.NumberFormat(tag, { maximumFractionDigits: 1 }).format(Math.abs(x.d) * 100)} pp` : pct(Math.abs(x.d))}
                </span>
                {t.vs}
              </p>
            </li>
          );
        })}
      </ul>

      {asTable ? (
        <div className="tariff mt-6">
          <table>
            <caption className="sr-only">{t.monthly}</caption>
            <thead>
              <tr>
                <th scope="col">{t.month}</th>
                <th scope="col">{t.sales}</th>
                <th scope="col">{t.orders}</th>
                <th scope="col">{t.margin}</th>
              </tr>
            </thead>
            <tbody>
              {current.months.map((m) => (
                <tr key={m.index}>
                  <th scope="row">{monthName(m.index)}</th>
                  <td className="tabular-nums">{full(m.sales)}</td>
                  <td className="tabular-nums">{new Intl.NumberFormat(tag).format(m.orders)}</td>
                  <td className="tabular-nums">{pct(m.margin)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <figure className="sheet-block">
            <figcaption className="font-medium">{t.monthly}</figcaption>
            <div className="relative mt-4 h-[240px] pl-16">
              {ticks.map((v) => (
                <div key={v} className="absolute inset-x-0 flex items-center" style={{ bottom: `${(v / top) * 100}%` }} aria-hidden="true">
                  <span className="w-16 shrink-0 whitespace-nowrap pr-2 text-right text-[12px] tabular-nums text-muted-foreground">{money(v)}</span>
                  <span className="h-px flex-1 bg-[color-mix(in_oklab,var(--foreground)_10%,transparent)]" />
                </div>
              ))}
              <div className="absolute inset-y-0 left-16 right-0 flex items-end justify-around gap-[2px]">
                {current.months.map((m, i) => (
                  <div key={m.index} className="relative flex h-full flex-1 items-end justify-center">
                    {hover === i ? (
                      <div className="pointer-events-none absolute z-10 -translate-y-2 whitespace-nowrap rounded-[var(--r-sm)] border border-border bg-[var(--p-paper)] px-2.5 py-1.5 text-[13px] shadow-sm" style={{ bottom: `${(m.sales / top) * 100}%` }}>
                        <span className="block font-semibold">{full(m.sales)}</span>
                        <span className="block text-muted-foreground">{monthName(m.index)}</span>
                      </div>
                    ) : null}
                    <button
                      type="button"
                      aria-label={`${monthName(m.index)}: ${full(m.sales)}`}
                      onPointerEnter={() => setHover(i)}
                      onPointerLeave={() => setHover(null)}
                      onFocus={() => setHover(i)}
                      onBlur={() => setHover(null)}
                      className="flex h-full w-full max-w-[40px] items-end justify-center outline-none focus-visible:ring-2 focus-visible:ring-[var(--c-turquesa)]"
                    >
                      <span
                        className="block w-full max-w-[24px] rounded-t-[4px] transition-colors"
                        style={{ height: `${(m.sales / top) * 100}%`, background: hover === i ? "color-mix(in oklab, var(--c-turquesa-ink) 70%, var(--c-turquesa))" : "var(--c-turquesa-ink)" }}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-2 flex justify-around pl-16 text-[12px] text-muted-foreground" aria-hidden="true">
              {current.months.map((m, i) => (
                <span key={m.index} className={cn("flex-1 text-center", span === 12 && i % 2 === 1 && "max-sm:invisible")}>
                  {monthName(m.index)}
                </span>
              ))}
            </div>
          </figure>
          <figure className="sheet-block">
            <figcaption className="font-medium">{t.byChannel}</figcaption>
            <ul className="mt-4 grid gap-4">
              {current.byChannel.map((c) => (
                <li key={c.channel}>
                  <div className="flex items-baseline justify-between gap-3 text-[14px]">
                    <span>{t.channels[c.channel]}</span>
                    <span className="font-semibold tabular-nums">{money(c.sales)}</span>
                  </div>
                  <div className="mt-1.5 h-3 rounded-r-[4px] bg-transparent" aria-hidden="true">
                    <div className="h-full rounded-r-[4px] bg-[var(--c-turquesa-ink)]" style={{ width: `${(c.sales / chMax) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </figure>
        </div>
      )}
      <p className="mt-4 text-[13px] text-muted-foreground">{t.sample}</p>
    </div>
  );
}

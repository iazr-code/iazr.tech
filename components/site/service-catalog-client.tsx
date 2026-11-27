"use client";

import { useState } from "react";
import { Search } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { BusinessUnitId } from "@/lib/types/iazr";
import type { ServiceView, UnitOption } from "@/lib/data/views";
import { fold } from "@/lib/palette";
import { ServiceTile } from "@/components/site/service-tile";
import { UnitIcon } from "@/components/site/unit-icon";

export type CatalogLabels = { search: string; placeholder: string; unit: string; all: string; results: string; noResults: string };

/** The full catalogue: search plus a unit filter, grouped by unit. Receives light views only. */
export function ServiceCatalogClient({ locale, items, units, labels }: { locale: Locale; items: ServiceView[]; units: UnitOption[]; labels: CatalogLabels }) {
  const [q, setQ] = useState("");
  const [unit, setUnit] = useState<BusinessUnitId | "all">("all");

  const words = fold(q).split(/\s+/).filter(Boolean);
  const groups = units
    .filter((u) => unit === "all" || u.id === unit)
    .map((u) => ({
      unit: u,
      items: items.filter((s) => {
        if (s.unitId !== u.id) return false;
        if (!words.length) return true;
        const hay = fold(`${s.name} ${s.short} ${u.name}`);
        return words.every((w) => hay.includes(w));
      }),
    }))
    .filter((g) => g.items.length);
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div>
      <div className="filters">
        <label className="filter grow">
          <span className="filter__label">{labels.search}</span>
          <span className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={labels.placeholder} className="filter__select w-full !pl-9" type="search" />
          </span>
        </label>
        <label className="filter">
          <span className="filter__label">{labels.unit}</span>
          <select value={unit} onChange={(e) => setUnit(e.target.value as BusinessUnitId | "all")} className="filter__select">
            <option value="all">{labels.all}</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.code} · {u.name}
              </option>
            ))}
          </select>
        </label>
        <p className="filter__count" aria-live="polite">
          {total} {labels.results}
        </p>
      </div>

      {groups.length === 0 ? <p className="mt-10 text-muted-foreground">{labels.noResults}</p> : null}
      {groups.map((g) => (
        <section key={g.unit.id} className="mt-12" aria-labelledby={`cat-${g.unit.id}`}>
          <h2 id={`cat-${g.unit.id}`} className="flex items-center gap-3 font-display text-[22px] font-medium tracking-[-0.02em]">
            <UnitIcon icon={g.unit.icon} className="text-accent-text" />
            <span className="font-mono text-[14px] text-accent-text">{g.unit.code}</span>
            {g.unit.name}
          </h2>
          <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((s) => (
              <li key={s.id} className="flex">
                <ServiceTile view={s} locale={locale} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

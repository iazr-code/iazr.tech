"use client";

import { useState } from "react";
import Link from "next/link";

import type { BusinessUnitId } from "@/lib/types/iazr";
import type { Option, ProjectView, UnitOption } from "@/lib/data/views";
import { ProjectTile } from "@/components/site/project-card";

type Kind = "all" | "real" | "demo";

export type ShowcaseLabels = {
  filters: string;
  unit: string;
  sector: string;
  status: string;
  all: string;
  real: string;
  demo: string;
  results: string;
  noResults: string;
  viewAll: string;
  viewProject: string;
};

/**
 * The filterable showcase: by business unit, sector and case type (real
 * project or reference case). `limit` shows the first N matches with a link
 * to the full page. Receives light views only.
 */
export function ProjectShowcaseClient({
  projects,
  units,
  sectors,
  labels,
  allHref,
  limit,
  initialUnit = "all",
}: {
  projects: ProjectView[];
  units: UnitOption[];
  sectors: Option[];
  labels: ShowcaseLabels;
  allHref: string;
  limit?: number;
  initialUnit?: BusinessUnitId | "all";
}) {
  const [unit, setUnit] = useState<BusinessUnitId | "all">(initialUnit);
  const [sector, setSector] = useState<string>("all");
  const [kind, setKind] = useState<Kind>("all");

  const filtered = projects.filter(
    (p) =>
      (unit === "all" || p.unitIds.includes(unit)) &&
      (sector === "all" || p.sectorId === sector) &&
      (kind === "all" || (kind === "real" ? p.isReal : !p.isReal))
  );
  const shown = limit ? filtered.slice(0, limit) : filtered;

  return (
    <div>
      <div className="filters" role="group" aria-label={labels.filters}>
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
        <label className="filter">
          <span className="filter__label">{labels.sector}</span>
          <select value={sector} onChange={(e) => setSector(e.target.value)} className="filter__select">
            <option value="all">{labels.all}</option>
            {sectors.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <div className="filter">
          <span className="filter__label">{labels.status}</span>
          <div className="seg seg--light" role="radiogroup" aria-label={labels.status}>
            {(
              [
                ["all", labels.all],
                ["real", labels.real],
                ["demo", labels.demo],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className="seg__item">
                {label}
              </button>
            ))}
          </div>
        </div>
        <p className="filter__count" aria-live="polite">
          {filtered.length} {labels.results}
        </p>
      </div>

      {shown.length ? (
        <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <li key={p.id} className="flex">
              <ProjectTile view={p} cta={labels.viewProject} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-muted-foreground">{labels.noResults}</p>
      )}
      {limit && filtered.length > limit ? (
        <Link href={allHref} className="btn btn--secondary mt-8">
          {labels.viewAll} ({filtered.length})
        </Link>
      ) : null}
    </div>
  );
}

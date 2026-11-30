"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Eye, X } from "lucide-react";

import type { BusinessUnitId } from "@/lib/types/iazr";
import type { Option, ProjectView, UnitOption } from "@/lib/data/views";
import { ProjectTile } from "@/components/site/project-card";
import { SafeImage } from "@/components/site/safe-image";
import { cn } from "@/lib/utils";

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
  quickView: string;
  close: string;
  viewer3d: string;
  resultReal: string;
  resultDemo: string;
  technologies: string;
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
  const [quick, setQuick] = useState<ProjectView | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // The quick view is a native modal dialog: focus trap, Escape and backdrop for free.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (quick && !d.open) d.showModal();
    if (!quick && d.open) d.close();
  }, [quick]);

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
            <li key={p.id} className="relative flex">
              <ProjectTile view={p} cta={labels.viewProject} />
              <button type="button" className="quick-btn" aria-haspopup="dialog" onClick={() => setQuick(p)}>
                <Eye className="size-4" aria-hidden="true" />
                {labels.quickView}
                <span className="sr-only">: {p.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-muted-foreground">{labels.noResults}</p>
      )}
      <dialog ref={dialog} className="app-dialog quick-view g-white" aria-label={quick?.name ?? labels.quickView} onClose={() => setQuick(null)}>
        {quick ? (
          <div className="grid gap-0 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <div className="quick-view__cover">
              <SafeImage src={quick.cover} alt={quick.coverAlt} fallbackLabel={quick.name} fill sizes="(max-width: 768px) 100vw, 480px" className="object-cover object-top" unoptimized={quick.cover.endsWith(".svg")} />
            </div>
            <div className="flex flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <span className={cn("status-pill", quick.isReal && "status-pill--accent")}>{quick.status}</span>
                <button type="button" className="quick-view__close" onClick={() => setQuick(null)} aria-label={labels.close}>
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>
              <h3 className="mt-3 font-display text-[24px] font-medium leading-tight tracking-[-0.02em]">{quick.name}</h3>
              <p className="mt-1 text-[14px] text-muted-foreground">
                {quick.sector} · {quick.skill} · {quick.year} · <span className="font-mono">{quick.codes}</span>
              </p>
              <p className="mt-4 text-[15px]">{quick.summary}</p>
              <p className="t-label mt-4 text-muted-foreground">{quick.isReal ? labels.resultReal : labels.resultDemo}</p>
              <p className="mt-1 text-[15px]">{quick.result}</p>
              <p className="t-label mt-4 text-muted-foreground">{labels.technologies}</p>
              <p className="mt-2 flex flex-wrap gap-1.5">
                {quick.tech.map((x) => (
                  <span key={x} className="status-pill status-pill--outline">
                    {x}
                  </span>
                ))}
              </p>
              <div className="mt-auto flex flex-wrap gap-2 pt-6">
                <Link href={quick.href} className="btn btn--primary">
                  {labels.viewProject}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
                {quick.isReal ? (
                  <Link href={`${allHref}#casos`} className="btn btn--secondary">
                    {labels.viewer3d}
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
      {limit && filtered.length > limit ? (
        <Link href={allHref} className="btn btn--secondary mt-8">
          {labels.viewAll} ({filtered.length})
        </Link>
      ) : null}
    </div>
  );
}

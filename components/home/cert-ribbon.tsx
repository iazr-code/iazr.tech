"use client";

import { useState } from "react";
import { ArrowUpRight, BadgeCheck } from "lucide-react";

import { cn } from "@/lib/utils";

export type CertGroup = { id: string; vendor: string; credentials: Array<{ name: string; issuer: string; date?: string; verifyUrl?: string }> };

/** The founder's verifiable certifications as a filterable, horizontally scrolling ribbon. */
export function CertRibbon({ groups, labels }: { groups: CertGroup[]; labels: { title: string; all: string; verify: string } }) {
  const [group, setGroup] = useState("all");
  const total = groups.reduce((n, g) => n + g.credentials.length, 0);
  const items = groups.flatMap((g) => g.credentials.map((c) => ({ ...c, group: g.id }))).filter((c) => group === "all" || c.group === group);
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="t-label text-[var(--c-piano)]">
          {labels.title} · {total}
        </h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label={labels.title}>
          {[{ id: "all", vendor: labels.all }, ...groups].map((g) => (
            <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => setGroup(g.id)} className={cn("chip !min-h-9 !text-[14px]", group === g.id && "chip--on")}>
              {g.vendor}
            </button>
          ))}
        </div>
      </div>
      <ul className="cert-ribbon" aria-live="polite">
        {items.map((c) => (
          <li key={c.name} className="cert-card">
            <BadgeCheck className="size-5 text-[var(--c-turquesa-ink)]" strokeWidth={1.75} aria-hidden="true" />
            <p className="mt-3 font-medium leading-snug">{c.name}</p>
            <p className="mt-1 text-[13px] text-[var(--c-muted-light)]">
              {c.issuer}
              {c.date ? ` · ${c.date}` : ""}
            </p>
            {c.verifyUrl ? (
              <a href={c.verifyUrl} target="_blank" rel="noopener noreferrer" className="link mt-auto pt-3 text-[13px]">
                {labels.verify}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
                <span className="sr-only">: {c.name}</span>
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { ProjectView } from "@/lib/data/views";
import { cn } from "@/lib/utils";
import { SafeImage } from "@/components/site/safe-image";

/** A project card from its light view: cover, status, unit codes, name, sector and skill. */
export function ProjectTile({ view, cta }: { view: ProjectView; cta: string }) {
  return (
    <Link href={view.href} className="project-card lift" data-cursor="view">
      <span className="project-card__cover">
        <SafeImage
          src={view.cover}
          alt={view.coverAlt}
          fallbackLabel={view.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
          className="object-cover object-top"
          unoptimized={view.cover.endsWith(".svg")}
        />
      </span>
      <span className="flex flex-wrap items-center gap-2 px-5 pt-4">
        <span className={cn("status-pill", view.isReal && "status-pill--accent")}>{view.status}</span>
        <span className="font-mono text-[13px] text-muted-foreground">{view.codes}</span>
      </span>
      <span className="block px-5 pt-3 font-display text-[19px] font-medium leading-snug tracking-[-0.015em]">{view.name}</span>
      <span className="block px-5 pt-1 text-[14px] text-muted-foreground">
        {view.sector} · {view.skill}
      </span>
      <span className="mt-auto flex items-center gap-1 px-5 pb-5 pt-4 text-[14px] font-medium">
        {cta}
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </span>
    </Link>
  );
}

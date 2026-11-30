import type { Locale } from "@/lib/i18n/config";
import type { BusinessUnitId, ProjectShowcaseItem } from "@/lib/types/iazr";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { projectView, sectorOptions, unitOptions } from "@/lib/data/views";
import { ProjectTile } from "@/components/site/project-card";
import { ProjectShowcaseClient } from "@/components/site/project-showcase-client";

/** A single project card (server side). */
export function ProjectCard({ project, locale }: { project: ProjectShowcaseItem; locale: Locale }) {
  return <ProjectTile view={projectView(project, locale)} cta={getSiteCopy(locale).common.viewProject} />;
}

/** The filterable showcase: builds light views on the server and hands them to the client filter. */
export function ProjectShowcase({
  projects,
  locale,
  limit,
  initialUnit = "all",
}: {
  projects: ProjectShowcaseItem[];
  locale: Locale;
  limit?: number;
  initialUnit?: BusinessUnitId | "all";
}) {
  const copy = getSiteCopy(locale);
  const t = copy.common;
  return (
    <ProjectShowcaseClient
      projects={projects.map((p) => projectView(p, locale))}
      units={unitOptions(locale)}
      sectors={sectorOptions([...new Set(projects.map((p) => p.sectorId))], locale)}
      labels={{
        filters: t.filters,
        unit: t.unit,
        sector: t.sector,
        status: t.status,
        all: t.all,
        real: t.realProject,
        demo: t.demoCase,
        results: t.results,
        noResults: t.noResults,
        viewAll: t.viewAll,
        viewProject: t.viewProject,
        quickView: t.quickView,
        close: t.close,
        viewer3d: t.viewer3d,
        resultReal: copy.pages.projectResults,
        resultDemo: copy.pages.projectExpected,
        technologies: t.technologies,
      }}
      allHref={`/${locale}/proyectos`}
      limit={limit}
      initialUnit={initialUnit}
    />
  );
}

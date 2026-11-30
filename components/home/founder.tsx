import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";

import { certificationCount, certifications } from "@/lib/data/experience";
import { siteConfig } from "@/lib/data/site";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { localize } from "@/lib/i18n/localized";
import { SpotlightPortrait } from "@/components/home/spotlight-portrait";
import { CertRibbon, type CertGroup } from "@/components/home/cert-ribbon";
import { SocialTile, type SocialName } from "@/components/site/social-tile";

export const CV_URL = "https://drive.google.com/file/d/1uXSsTCNRBIJW5D3zHWLMhyqlnwWQ69sp/view?usp=sharing";
/** The founder portrait (from imgact.jpeg, cropped to its circle; the original is kept in public/images). */
export const PORTRAIT_SRC = "/images/ivan-zuniga.webp";

/**
 * The founder as an editorial poster on soft sand: the name set across the
 * top (IVÁN in outline, ZÚÑIGA solid), the spotlight portrait over its base,
 * a three-line bio with the CTAs, the direct channels drawn as inline SVG,
 * and a filterable ribbon of verifiable certifications.
 */
export function Founder({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const t = dict.founder;
  const certs = String(certificationCount);
  const channels: Array<{ id: SocialName; label: string; meta: string; href: string }> = [
    { id: "linkedin", label: "LinkedIn", meta: "/in/iazr96", href: siteConfig.socials.linkedin },
    { id: "github", label: "GitHub", meta: t.githubMeta, href: siteConfig.socials.github },
    { id: "instagram", label: "Instagram", meta: "@iazr.tech", href: siteConfig.socials.instagram },
  ];
  const groups: CertGroup[] = certifications.map((g) => ({
    id: g.id,
    vendor: g.vendor,
    credentials: g.credentials.map((c) => ({ name: c.name, issuer: c.issuer, date: c.date ? localize(c.date, locale) : undefined, verifyUrl: c.verifyUrl })),
  }));

  return (
    <section id="fundador" data-world-section="founder" className="section g-poster !min-h-0">
      <div className="wrap">
        <div className="poster">
          <h2 className="poster__name" aria-label={t.nameLabel}>
            <span className="poster__outline" aria-hidden="true">
              {t.nameA}
            </span>{" "}
            <span aria-hidden="true">{t.nameB}</span>
          </h2>

          <div className="poster__grid">
            <div className="poster__left">
              <p className="text-[clamp(20px,0.6vw+16px,24px)] font-semibold leading-snug tracking-[-0.02em] text-[var(--c-piano)]">{t.role}</p>
              <p className="mt-4 max-w-[46ch] text-[var(--c-muted-light)]">{t.summary.replace("{certs}", certs)}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={`/${locale}/fundador`} className="pill pill--solid">
                  {t.ctaAbout}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
                <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="pill">
                  <Download className="size-4" aria-hidden="true" />
                  {t.ctaCv}
                </a>
              </div>
            </div>

            <div className="poster__portrait">
              <SpotlightPortrait src={PORTRAIT_SRC} alt={t.portraitAlt} hint={t.revealHint} />
            </div>

            <nav className="poster__right" aria-label={t.channelsLabel}>
              {channels.map((c) => (
                <a key={c.id} href={c.href} target="_blank" rel="noopener noreferrer" className="channel-pill">
                  <SocialTile name={c.id} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-tight">{c.label}</span>
                    <span className="block truncate text-[13px] text-[var(--c-muted-light)]">{c.meta}</span>
                  </span>
                  <ArrowUpRight className="channel-pill__arrow size-4" aria-hidden="true" />
                </a>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-14 max-lg:mt-10">
          <CertRibbon groups={groups} labels={{ title: t.certsTitle, all: t.certsAll, verify: locale === "es" ? "Verificar" : "Verify" }} />
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";

import { siteConfig } from "@/lib/data/site";
import { units } from "@/lib/data/units";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { InstallButton } from "@/components/pwa/install-button";
import { PortalButton } from "@/components/passkey/portal-button";
import { MachineMode } from "@/components/site/machine-mode";

/**
 * The close on Negro Piano: the brand line and the main action, the name set
 * across the wrap, then the directory (units, company, resources, contact)
 * and the legal row.
 */
export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = getSiteCopy(locale);
  const home = `/${locale}`;
  const company = [
    { label: t.nav.solutions, href: `${home}/soluciones` },
    { label: "IA-ZR Control", href: `${home}/soluciones/iazr-control` },
    { label: t.nav.projects, href: `${home}/proyectos` },
    { label: t.nav.sectors, href: `${home}/sectores` },
    { label: t.nav.about, href: `${home}/nosotros` },
    { label: locale === "es" ? "Metodología" : "Method", href: `${home}/metodologia` },
    { label: locale === "es" ? "Fundador" : "Founder", href: `${home}/fundador` },
  ];
  const resources = [
    { label: "IAZR Lab", href: `${home}/lab` },
    { label: locale === "es" ? "Tarifario" : "Pricing", href: `${home}/tarifario` },
    { label: "FAQ", href: `${home}/faq` },
    { label: t.nav.contact, href: `${home}/contacto` },
    { label: t.nav.cta, href: `${home}/diagnostico` },
  ];
  const contact = [
    { label: siteConfig.author.whatsappDisplay, href: siteConfig.socials.whatsapp },
    { label: siteConfig.author.email, href: siteConfig.socials.email },
    { label: "LinkedIn", href: siteConfig.socials.linkedin },
    { label: "Instagram", href: siteConfig.socials.instagram },
    { label: "GitHub", href: siteConfig.socials.github },
  ];
  const year = new Date().getFullYear();

  return (
    <footer id="cierre" data-slot="footer" className="closing g-deep section flex flex-col !min-h-0">
      <div className="wrap flex flex-1 flex-col">
        <div className="grid gap-x-6 gap-y-6 lg:grid-cols-12 lg:items-end">
          <h2 className="t-h2 lg:col-span-8">{dict.footer.closeTitle}</h2>
          <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:col-start-9">
            <p className="text-muted-foreground">{t.home.contactLead}</p>
            <Link href={`${home}/diagnostico`} className="btn btn--primary max-sm:w-full">
              {t.nav.cta}
            </Link>
            <MachineMode copy={t.common.machine} />
          </div>
        </div>
        <p aria-hidden="true" className="t-wordmark mt-12 select-none font-display font-medium max-sm:mt-8">
          IA-ZR
        </p>

        <div className="mt-12 grid gap-x-6 gap-y-10 border-t border-border pt-10 sm:grid-cols-2 lg:grid-cols-12">
          <nav aria-label={t.nav.services} className="lg:col-span-4">
            <h3 className="t-label text-muted-foreground">{t.nav.services}</h3>
            <ul className="mt-3 grid gap-y-1">
              {units.map((u) => (
                <li key={u.id}>
                  <Link href={`${home}/servicios/${u.slug}`} className="link inline-flex min-h-10 items-center gap-2 text-[15px]">
                    <span className="font-mono text-[13px] text-[var(--c-turquesa)]">{u.code}</span>
                    {u.name[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={locale === "es" ? "Empresa" : "Company"} className="lg:col-span-3 lg:col-start-6">
            <h3 className="t-label text-muted-foreground">{locale === "es" ? "Empresa" : "Company"}</h3>
            <ul className="mt-3 grid gap-y-1">
              {company.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="link inline-flex min-h-10 items-center text-[15px]">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="t-label mt-6 text-muted-foreground">{t.nav.resources}</h3>
            <ul className="mt-3 grid gap-y-1">
              {resources.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="link inline-flex min-h-10 items-center text-[15px]">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:col-span-3 lg:col-start-10">
            <h3 className="t-label text-muted-foreground">{dict.footer.contact}</h3>
            <ul className="mt-3 grid gap-y-1">
              {contact.map((l) => (
                <li key={l.href} className="min-w-0">
                  <a
                    href={l.href}
                    target={l.href.startsWith("mailto") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className="link inline-flex min-h-10 max-w-full items-center truncate text-[15px]"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[14px] text-muted-foreground">{dict.footer.location}</p>
            <div className="mt-4 flex flex-col items-start gap-3">
              <PortalButton t={dict.portal} variant="link" className="text-[14px]" />
              <InstallButton label={dict.pwa.install} />
            </div>
          </div>
        </div>
        <div className="mt-10 grid gap-x-6 gap-y-2 border-t border-border pt-6 text-[13px] text-muted-foreground lg:grid-cols-12">
          <p className="lg:col-span-5">
            © {year} IA-ZR · iazr.tech · {dict.footer.rights}
          </p>
          <p className="lg:col-span-6 lg:col-start-7">{dict.footer.trademarks}</p>
        </div>
      </div>
    </footer>
  );
}

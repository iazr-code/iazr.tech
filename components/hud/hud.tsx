"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";

import { defaultLocale, isLocale } from "@/lib/i18n/config";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { units } from "@/lib/data/units";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/brand/brand-logo";
import { LanguageSwitch } from "@/components/hud/language-switch";
import { CommandButton } from "@/components/palette/command-palette";
import { CurrencySwitch } from "@/components/site/price";
import { UnitIcon } from "@/components/site/unit-icon";

/**
 * The site's one fixed bar, on Negro Piano: the logo, seven sections with the
 * Services mega menu (the nine units), language and currency, and the primary
 * "Request a diagnosis" action in Turquesa. Below 1360px a menu button opens a
 * full-screen sheet with the same items.
 */
export function Hud() {
  const pathname = usePathname();
  const segment = pathname.split("/")[1];
  const locale = isLocale(segment) ? segment : defaultLocale;
  const t = getSiteCopy(locale).nav;
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const megaId = useId();
  const megaRef = useRef<HTMLDivElement>(null);
  const megaButton = useRef<HTMLButtonElement>(null);
  const home = `/${locale}`;

  useEffect(() => {
    setOpen(false);
    setMega(false);
  }, [pathname]);

  useEffect(() => {
    if (!open && !mega) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (mega) megaButton.current?.focus();
      setOpen(false);
      setMega(false);
    };
    const onPointer = (e: PointerEvent) => {
      if (!mega) return;
      const target = e.target as Node;
      if (megaRef.current?.contains(target) || megaButton.current?.contains(target)) return;
      setMega(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    if (open) document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.documentElement.style.overflow = "";
    };
  }, [open, mega]);

  const links = [
    { label: t.solutions, href: `${home}/soluciones` },
    { label: t.projects, href: `${home}/proyectos` },
    { label: t.sectors, href: `${home}/sectores` },
    { label: t.about, href: `${home}/nosotros` },
    { label: t.resources, href: `${home}/lab` },
    { label: t.contact, href: `${home}/contacto` },
  ];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header data-slot="hud" className="site-nav">
      <div className="wrap flex h-full items-center justify-between gap-4">
        <a href="#main" className="skip-link sr-only focus-visible:not-sr-only">
          {t.skip}
        </a>
        <Link href={home} aria-label="IA-ZR, inicio" className="shrink-0">
          <BrandLogo badge={false} className="sm:hidden" />
          <BrandLogo className="max-sm:hidden" />
        </Link>

        <nav aria-label={t.primary} className="hidden items-center gap-[14px] min-[1360px]:flex">
          <Link href={links[0].href} className={cn("nav-link", isActive(links[0].href) && "nav-link--on")}>
            {links[0].label}
          </Link>
          <button
            ref={megaButton}
            type="button"
            aria-expanded={mega}
            aria-controls={megaId}
            onClick={() => setMega((v) => !v)}
            className={cn("nav-link inline-flex items-center gap-1", (mega || isActive(`${home}/servicios`)) && "nav-link--on")}
          >
            {t.services}
            <ChevronDown className={cn("size-4 transition-transform duration-200", mega && "rotate-180")} aria-hidden="true" />
          </button>
          {links.slice(1).map((l) => (
            <Link key={l.href} href={l.href} className={cn("nav-link", isActive(l.href) && "nav-link--on")}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitch className="hidden md:flex" />
          <CurrencySwitch label={t.currency} className="hidden md:flex" />
          <span className="min-[1360px]:hidden">
            <CommandButton label={locale === "es" ? "Abrir el centro de comandos (Ctrl+K)" : "Open the command centre (Ctrl+K)"} />
          </span>
          <Link href={`${home}/diagnostico`} className="btn btn--primary max-sm:hidden">
            {t.cta}
          </Link>
          <button
            type="button"
            aria-label={open ? t.menuClose : t.menuOpen}
            aria-expanded={open}
            aria-controls="hud-menu"
            onClick={() => setOpen((v) => !v)}
            className="btn btn--secondary size-11 !p-0 min-[1360px]:hidden"
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mega ? (
        <div id={megaId} ref={megaRef} className="mega max-[1359px]:hidden" role="region" aria-label={t.megaTitle}>
          <div className="wrap py-7">
            <div className="flex items-baseline justify-between gap-6">
              <p className="t-label text-muted-foreground">{t.megaTitle}</p>
              <Link href={`${home}/servicios`} className="link text-[14px] text-[var(--c-turquesa)]">
                {t.megaAll}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-5 grid grid-cols-3 gap-3">
              {units.map((u) => (
                <li key={u.id}>
                  <Link href={`${home}/servicios/${u.slug}`} className="mega__item">
                    <span className="mega__icon">
                      <UnitIcon icon={u.icon} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[13px] text-[var(--c-turquesa)]">{u.code}</span>
                      <span className="block font-medium leading-snug">{u.name[locale]}</span>
                      <span className="mt-1 block text-[14px] leading-snug text-muted-foreground">{u.summary[locale]}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      {open ? (
        <div id="hud-menu" className="fixed inset-x-0 bottom-0 top-[var(--nav)] z-40 overflow-y-auto bg-background min-[1360px]:hidden">
          <div className="wrap flex flex-col py-4">
            {[{ label: t.home, href: home }, links[0], { label: t.services, href: `${home}/servicios` }, ...links.slice(1)].map((item) => (
              <Link key={item.href} href={item.href} className="flex h-14 items-center border-b border-border font-display text-xl font-medium">
                {item.label}
              </Link>
            ))}
            <p className="t-label mt-6 text-muted-foreground">{t.megaTitle}</p>
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">
              {units.map((u) => (
                <li key={u.id}>
                  <Link href={`${home}/servicios/${u.slug}`} className="flex min-h-12 items-center gap-3 rounded-[var(--r-md)] px-2 hover:bg-secondary">
                    <UnitIcon icon={u.icon} className="text-[var(--c-turquesa)]" />
                    <span className="font-mono text-[13px] text-muted-foreground">{u.code}</span>
                    <span className="min-w-0 truncate">{u.name[locale]}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <LanguageSwitch />
              <CurrencySwitch label={t.currency} />
            </div>
            <Link href={`${home}/diagnostico`} className="btn btn--primary mt-5 w-full">
              {t.cta}
            </Link>
            <Link href={`${home}/servicios`} className="btn btn--secondary mt-3 w-full">
              {t.explore}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}

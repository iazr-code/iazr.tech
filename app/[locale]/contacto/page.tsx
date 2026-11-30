import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getSiteCopy } from "@/lib/i18n/site-copy";
import { pageMetadata } from "@/lib/seo/metadata";
import { siteConfig } from "@/lib/data/site";
import { Footer } from "@/components/footer";
import { PageHeader } from "@/components/site/blocks";
import { Diagnosis } from "@/components/site/diagnosis";
import { SocialTile, type SocialName } from "@/components/site/social-tile";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getSiteCopy(locale).pages;
  return pageMetadata({ locale, path: "/contacto", title: t.contactTitle, description: t.contactLead });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSiteCopy(locale);
  const es = locale === "es";
  const channels: Array<{ id: SocialName; label: string; meta: string; href: string }> = [
    { id: "whatsapp", label: "WhatsApp", meta: siteConfig.author.whatsappDisplay, href: siteConfig.socials.whatsapp },
    { id: "email", label: es ? "Correo" : "Email", meta: siteConfig.author.email, href: siteConfig.socials.email },
    { id: "linkedin", label: "LinkedIn", meta: "/in/iazr96", href: siteConfig.socials.linkedin },
    { id: "instagram", label: "Instagram", meta: "@iazr.tech", href: siteConfig.socials.instagram },
  ];
  return (
    <>
      <PageHeader locale={locale} crumbs={[{ label: t.nav.contact }]} title={t.pages.contactTitle} lead={t.pages.contactLead} />
      <section className="section g-white !min-h-0">
        <div className="wrap grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="t-h3">{t.pages.channels}</h2>
            <ul className="mt-5 grid gap-3">
              {channels.map((c) => (
                <li key={c.id}>
                  <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="channel-pill">
                    <SocialTile name={c.id} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-tight">{c.label}</span>
                      <span className="block truncate text-[13px] text-muted-foreground">{c.meta}</span>
                    </span>
                    <ArrowUpRight className="channel-pill__arrow size-4" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <dl className="mt-8 grid gap-3 text-[15px]">
              <div>
                <dt className="text-muted-foreground">{es ? "Ubicación" : "Location"}</dt>
                <dd>{es ? "Colombia · trabajo remoto con EE. UU. y LATAM" : "Colombia · remote work with the US and LATAM"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{es ? "Franja horaria" : "Time zone"}</dt>
                <dd>{siteConfig.timezone}</dd>
              </div>
            </dl>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <h2 className="t-h3">{t.home.contactTitle}</h2>
            <p className="mt-2 text-muted-foreground">{t.home.contactLead}</p>
            <div className="mt-6">
              <Diagnosis locale={locale} />
            </div>
          </div>
        </div>
      </section>
      <Footer locale={locale} dict={getDictionary(locale)} />
    </>
  );
}

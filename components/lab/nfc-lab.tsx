"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

import type { Locale } from "@/lib/i18n/config";
import { siteConfig } from "@/lib/data/site";
import { WorldErrorBoundary } from "@/components/world/error-boundary";
import { Price } from "@/components/site/price";
import type { Finish } from "@/components/lab/nfc-viewer";

// three.js and the scene load only when the visitor reaches the module.
const NfcViewer = dynamic(() => import("@/components/lab/nfc-viewer"), { ssr: false });

const T = {
  es: {
    finish: "Acabado de referencia",
    finishes: { piano: "Negro Piano mate", marfil: "Marfil", turquesa: "Turquesa", metal: "Metal cepillado" } as Record<Finish, string>,
    name: "Nombre en la tarjeta",
    company: "Empresa o cargo",
    hint: "Acerca tu teléfono",
    drag: "Arrastra para girar la tarjeta; la cara posterior lleva el QR a WhatsApp.",
    unit: "Tarjeta NFC",
    kit: "Kit NFC + QR",
    note: "Render de referencia: el material, la impresión y el envío son costos de terceros y el acabado final depende del proveedor.",
    cta: "Pedir tarjetas",
    fallback: "Tu navegador no puede mostrar el visor 3D. El producto sigue disponible: pide tus tarjetas por WhatsApp.",
    label: "Vista 3D de una tarjeta Smart NFC de IA-ZR",
    ph: { name: "Tu nombre", company: "Tu empresa" },
  },
  en: {
    finish: "Reference finish",
    finishes: { piano: "Matte Piano Black", marfil: "Ivory", turquesa: "Turquoise", metal: "Brushed metal" } as Record<Finish, string>,
    name: "Name on the card",
    company: "Company or role",
    hint: "Tap your phone",
    drag: "Drag to turn the card; the back carries the QR code to WhatsApp.",
    unit: "NFC card",
    kit: "NFC + QR kit",
    note: "Reference render: material, printing and shipping are third-party costs and the final finish depends on the supplier.",
    cta: "Order cards",
    fallback: "Your browser can't show the 3D viewer. The product is still available: order your cards on WhatsApp.",
    label: "3D view of an IA-ZR Smart NFC card",
    ph: { name: "Your name", company: "Your company" },
  },
};

/** Smart NFC card configurator: finish, name and company, previewed on an R3F card. */
export function NfcLab({ locale, cardCop, kitCop }: { locale: Locale; cardCop: number; kitCop: number }) {
  const t = T[locale];
  const [finish, setFinish] = useState<Finish>("piano");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [failed, setFailed] = useState(false);
  const [near, setNear] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  // Mount the 3D scene only when the stage approaches the viewport.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const order = `${siteConfig.socials.whatsapp}?text=${encodeURIComponent(
    locale === "es"
      ? `Hola IA-ZR, quiero tarjetas Smart NFC. Acabado: ${t.finishes[finish]}. Nombre: ${name || "-"}. Empresa: ${company || "-"}.`
      : `Hi IA-ZR, I'd like Smart NFC cards. Finish: ${t.finishes[finish]}. Name: ${name || "-"}. Company: ${company || "-"}.`
  )}`;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
      <div ref={stage} className="relative aspect-[4/3] overflow-hidden rounded-[var(--r-lg)] border border-border bg-[radial-gradient(80%_70%_at_50%_40%,var(--p-paper),var(--p-bg))] lg:col-span-7">
        {failed ? (
          <p className="absolute inset-0 grid place-items-center p-8 text-center text-muted-foreground">{t.fallback}</p>
        ) : near ? (
          <WorldErrorBoundary onError={() => setFailed(true)}>
            <NfcViewer finish={finish} name={name} company={company} qrText={siteConfig.socials.whatsapp} hint={t.hint} label={t.label} ph={t.ph} />
          </WorldErrorBoundary>
        ) : null}
      </div>
      <div className="lg:col-span-5">
        <fieldset>
          <legend className="font-medium">{t.finish}</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {(Object.keys(t.finishes) as Finish[]).map((f) => (
              <label key={f} className="choice">
                <input type="radio" name="nfc-finish" checked={finish === f} onChange={() => setFinish(f)} />
                <span>{t.finishes[f]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <label className="filter">
            <span className="filter__label">{t.name}</span>
            <input value={name} onChange={(e) => setName(e.target.value.slice(0, 32))} maxLength={32} autoComplete="off" className="filter__select" />
          </label>
          <label className="filter">
            <span className="filter__label">{t.company}</span>
            <input value={company} onChange={(e) => setCompany(e.target.value.slice(0, 40))} maxLength={40} autoComplete="off" className="filter__select" />
          </label>
        </div>
        <p className="mt-4 text-[14px] text-muted-foreground">{t.drag}</p>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-4 text-[15px]">
          <div>
            <dt className="text-[13px] text-muted-foreground">{t.unit}</dt>
            <dd className="font-medium">
              <Price cop={cardCop} unit="Por unidad" locale={locale} />
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted-foreground">{t.kit}</dt>
            <dd className="font-medium">
              <Price cop={kitCop} unit="Por proyecto" locale={locale} showUnit={false} />
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-[13px] text-muted-foreground">{t.note}</p>
        <div className="btn-row btn-row--stack mt-5">
          <a href={order} target="_blank" rel="noopener noreferrer" className="btn btn--primary">
            {t.cta}
          </a>
          <Link href={`/${locale}/servicios/cloud-infraestructura-iot/tarjetas-inteligentes`} className="btn btn--secondary">
            {locale === "es" ? "Ver la ficha" : "See the sheet"}
          </Link>
        </div>
      </div>
    </div>
  );
}

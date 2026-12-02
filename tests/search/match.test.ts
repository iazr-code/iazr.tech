import { describe, expect, it } from "vitest";

import { fold, match, type SearchEntry } from "@/lib/search/match";
import { searchView } from "@/lib/data/views";

const entry = (id: string, kind: SearchEntry["kind"], title: string, keywords = ""): SearchEntry => ({
  id,
  kind,
  title,
  keywords,
  href: `/es/${id}`,
  priceCop: 100_000,
  monthly: false,
});

const index: SearchEntry[] = [
  entry("city-whatsapp", "city", "Pedidos por WhatsApp con IA", "restaurante agentes"),
  entry("svc-whatsapp", "service", "Agentes de IA para WhatsApp", "atiende clientes"),
  entry("city-web", "city", "Página web", "tienda landing"),
  entry("svc-seguridad", "service", "Seguridad de la información", "ciberseguridad proteccion"),
  entry("svc-power", "service", "Power BI", "tableros reportes datos"),
  entry("demo-nfc", "demo", "Tarjeta NFC 3D", "nfc tarjeta"),
];

describe("search matching", () => {
  it("folds accents and case", () => {
    expect(fold("Página WEB Ñandú")).toBe("pagina web nandu");
    expect(match("PAGINA web", index)[0]?.id).toBe("city-web");
  });

  it("ranks a city solution above a catalogue service for the same need", () => {
    const hits = match("whatsapp", index);
    expect(hits.map((h) => h.id).slice(0, 2)).toEqual(["city-whatsapp", "svc-whatsapp"]);
  });

  it("understands common needs through synonyms", () => {
    expect(match("quiero un sitio", index)[0]?.id).toBe("city-web");
    expect(match("proteger mis datos", index).map((h) => h.id)).toContain("svc-seguridad");
    expect(match("reportes de ventas", index)[0]?.id).toBe("svc-power");
  });

  it("forgives one typo in longer words", () => {
    expect(match("whatsap", index)[0]?.id).toBe("city-whatsapp");
    expect(match("seguridda", index)[0]?.id).toBe("svc-seguridad");
  });

  it("returns nothing for empty or one-letter queries, and never more than five hits", () => {
    expect(match("", index)).toEqual([]);
    expect(match(" a ", index)).toEqual([]);
    const many = Array.from({ length: 12 }, (_, i) => entry(`x${i}`, "service", `Servicio web ${i}`));
    expect(match("web", many).length).toBe(5);
  });
});

describe("the real search index", () => {
  it("finds the WhatsApp agent and the shop dashboard in Spanish, with prices from the catalogue", () => {
    const es = searchView("es");
    const whatsapp = match("vender por whatsapp", es)[0];
    expect(whatsapp?.kind).toBe("city");
    expect(whatsapp?.business).toBe("restaurante");
    expect(match("inventario", es).some((h) => h.business === "tienda")).toBe(true);
    for (const e of es) if (e.priceCop !== null) expect(e.priceCop).toBeGreaterThan(0);
  });

  it("works in English", () => {
    expect(match("website", searchView("en"))[0]?.kind).toBe("city");
  });
});

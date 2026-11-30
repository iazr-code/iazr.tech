import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { importWithRetry, isChunkError } from "@/lib/lazy";
import { plainText } from "@/lib/ai/plain-text";
import { ChunkBoundary } from "@/components/site/chunk-boundary";
import { SocialTile } from "@/components/site/social-tile";
import { featuredProjects } from "@/lib/data/projects";
import { projectsCatalog } from "@/lib/data/projectsCatalog";
import { unitHighlights } from "@/lib/data/content";
import { serviceById } from "@/lib/data/servicesCatalog";
import { quickQuoteUnits, unitMatrixViews } from "@/lib/data/views";

const PUBLIC = join(process.cwd(), "public");

describe("loading code on demand", () => {
  it("retries a failed import once, then succeeds", async () => {
    let calls = 0;
    const load = vi.fn(() => (++calls === 1 ? Promise.reject(new Error("network")) : Promise.resolve("ok")));
    await expect(importWithRetry(load, 1, 1)).resolves.toBe("ok");
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("gives up after the retries and rejects with the last error", async () => {
    const load = vi.fn(() => Promise.reject(new Error("Loading chunk 7056 failed.")));
    await expect(importWithRetry(load, 1, 1)).rejects.toThrow("Loading chunk 7056 failed.");
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("recognises the errors a stale or missing chunk produces", () => {
    const chunk = new Error("Loading chunk 7056 failed.\n(error: http://localhost:3200/_next/static/chunks/22b8f64a.js)");
    chunk.name = "ChunkLoadError";
    expect(isChunkError(chunk)).toBe(true);
    expect(isChunkError(new TypeError("Failed to fetch dynamically imported module: /x.js"))).toBe(true);
    expect(isChunkError(new Error("Cannot read properties of undefined"))).toBe(false);
    expect(isChunkError("ChunkLoadError")).toBe(false);
  });

  it("keeps a failing widget inside its boundary", () => {
    expect(ChunkBoundary.getDerivedStateFromError(new Error("boom"))).toEqual({ error: new Error("boom") });
  });
});

describe("visual assets", () => {
  it("has every project cover, real screenshot and founder portrait on disk", () => {
    const paths = new Set([...projectsCatalog.map((p) => p.coverImage), ...featuredProjects.map((p) => p.image), "/images/ivan-zuniga.webp", "/images/ivan-zuniga.jpg"]);
    for (const p of paths) expect(existsSync(join(PUBLIC, p)), p).toBe(true);
    expect(projectsCatalog.filter((p) => p.isRealClientProject).every((p) => !p.coverImage.endsWith(".svg"))).toBe(true);
  });

  it("gives every icon SVG an intrinsic size, so it never measures 0×0", () => {
    const dir = join(PUBLIC, "icons");
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".svg"))) {
      const head = readFileSync(join(dir, f), "utf8").slice(0, 400);
      expect(head, f).toMatch(/<svg[^>]*\swidth="[\d.]+"/);
      expect(head, f).toMatch(/<svg[^>]*\sheight="[\d.]+"/);
    }
  });

  it("draws the social icons as inline SVG, with no image request to break", () => {
    for (const name of ["linkedin", "github", "instagram", "whatsapp", "email"] as const) {
      const html = renderToStaticMarkup(createElement(SocialTile, { name }));
      expect(html, name).toContain("<svg");
      expect(html, name).not.toContain("<img");
    }
  });
});

describe("home data", () => {
  it("gives each unit a line of at most 14 words and three real key services", () => {
    for (const [id, h] of Object.entries(unitHighlights)) {
      expect(h.line.es.split(/\s+/).length, id).toBeLessThanOrEqual(14);
      expect(h.line.en.split(/\s+/).length, id).toBeLessThanOrEqual(14);
      for (const s of h.featured) expect(serviceById(s), s).toBeTruthy();
    }
    const views = unitMatrixViews("es");
    expect(views).toHaveLength(9);
    for (const v of views) {
      expect(v.featured, v.id).toHaveLength(3);
      expect(v.fromCop, v.id).toBeGreaterThan(0);
    }
  });

  it("offers two or three increasing scopes per unit in the quick quote, all from the price list", () => {
    for (const u of quickQuoteUnits("es")) {
      expect(u.options.length, u.id).toBeGreaterThanOrEqual(2);
      expect(u.options.length, u.id).toBeLessThanOrEqual(3);
      for (let i = 1; i < u.options.length; i += 1) expect(u.options[i - 1].cop, u.id).toBeLessThanOrEqual(u.options[i].cop);
    }
  });
});

describe("assistant text", () => {
  it("strips Markdown the chat window cannot render", () => {
    expect(plainText("Cuesta **desde $4.200.000 COP** por proyecto.")).toBe("Cuesta desde $4.200.000 COP por proyecto.");
    expect(plainText("Ficha: [Agentes de IA](https://iazr.tech/es/servicios/x)")).toBe("Ficha: Agentes de IA: https://iazr.tech/es/servicios/x");
    expect(plainText("Visita <https://iazr.tech/es/diagnostico>.")).toBe("Visita https://iazr.tech/es/diagnostico.");
    expect(plainText("## Opciones\n* Una\n* Dos")).toBe("Opciones\n• Una\n• Dos");
  });
});

describe("content security policy", () => {
  it("turns off Zod's eval probe in the browser, where the CSP has no 'unsafe-eval'", async () => {
    vi.stubGlobal("window", {});
    try {
      await import("@/lib/zod-browser");
      const { config } = await import("zod/v4/core");
      expect(config().jitless).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("loads that switch before the AI SDK builds its schemas in the assistant's chat", () => {
    const source = readFileSync(join(process.cwd(), "components/chat/terminal-chat.tsx"), "utf8");
    expect(source.match(/^import .+$/gm)?.[0]).toBe('import "@/lib/zod-browser";');
  });
});

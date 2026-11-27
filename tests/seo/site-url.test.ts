import { afterEach, describe, expect, it, vi } from "vitest";

const original = process.env.NEXT_PUBLIC_SITE_URL;

afterEach(() => {
  if (original === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
  else process.env.NEXT_PUBLIC_SITE_URL = original;
  vi.resetModules();
});

describe("siteConfig.url", () => {
  it("keeps only the origin, so a locale path never doubles in canonical URLs", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://iazr-tech.vercel.app/es/";
    vi.resetModules();
    const { siteConfig } = await import("@/lib/data/site");
    expect(siteConfig.url).toBe("https://iazr-tech.vercel.app");
  });

  it("falls back to the official domain for a value that is not a URL", async () => {
    process.env.NEXT_PUBLIC_SITE_URL = "not a url";
    vi.resetModules();
    const { siteConfig } = await import("@/lib/data/site");
    expect(siteConfig.url).toBe("https://iazr.tech");
  });
});

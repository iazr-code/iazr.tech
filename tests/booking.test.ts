import { describe, expect, it } from "vitest";

import { resolveBookingUrl } from "@/lib/booking";

describe("resolveBookingUrl on the site's own origin", () => {
  it("rejects the site itself so the drawer never frames the site", () => {
    expect(resolveBookingUrl("https://iazr-tech.vercel.app/es", "https://iazr-tech.vercel.app")).toBeNull();
    expect(resolveBookingUrl("https://iazr.tech/agenda", "https://iazr-tech.vercel.app")).toBeNull();
    expect(resolveBookingUrl("https://cal.com/iazr/diagnostico", "https://iazr-tech.vercel.app")).toBe("https://cal.com/iazr/diagnostico");
  });
});

describe("resolveBookingUrl", () => {
  it("rejects missing or empty values", () => {
    expect(resolveBookingUrl(undefined)).toBeNull();
    expect(resolveBookingUrl("")).toBeNull();
    expect(resolveBookingUrl("   ")).toBeNull();
  });

  it("rejects non-https and malformed URLs", () => {
    expect(resolveBookingUrl("http://cal.com/x")).toBeNull();
    expect(resolveBookingUrl("javascript:alert(1)")).toBeNull();
    expect(resolveBookingUrl("not a url")).toBeNull();
    expect(resolveBookingUrl("data:text/html,<script>")).toBeNull();
  });

  it("accepts https URLs, trimmed", () => {
    expect(resolveBookingUrl("https://cal.com/iazr/30min")).toBe("https://cal.com/iazr/30min");
    expect(resolveBookingUrl("  https://calendly.com/iazr  ")).toBe("https://calendly.com/iazr");
  });
});

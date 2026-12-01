import { describe, expect, it } from "vitest";

import nextConfig from "@/next.config";

type Rule = { source: string; headers: { key: string; value: string }[] };

const rules = (await nextConfig.headers?.()) as Rule[];
const global = rules.find((r) => r.source === "/:path*")!;
const header = (key: string, rule: Rule = global) => rule.headers.find((h) => h.key === key)?.value;

describe("security headers", () => {
  it("leaves out the passkey features, whose default is already self", () => {
    const policy = header("Permissions-Policy")!;
    expect(policy).not.toMatch(/publickey-credentials/);
    expect(policy).toContain("camera=(self)");
    expect(policy).toContain("microphone=(self)");
  });

  it("sends CSP violations to the report endpoint", () => {
    expect(header("Content-Security-Policy")).toMatch(/report-uri \/api\/csp-report/);
    expect(header("Content-Security-Policy")).toMatch(/report-to csp-endpoint/);
    expect(header("Reporting-Endpoints")).toBe('csp-endpoint="/api/csp-report"');
  });

  it("keeps resources same-origin and opens only public images to other origins", () => {
    expect(header("Cross-Origin-Resource-Policy")).toBe("same-origin");
    for (const source of ["/images/:path*", "/icons/:path*", "/proyectos/:path*", "/textures/:path*", "/:locale/opengraph-image"]) {
      const rule = rules.find((r) => r.source === source);
      expect(rule, source).toBeDefined();
      expect(header("Cross-Origin-Resource-Policy", rule)).toBe("cross-origin");
    }
  });

  it("answers CORS with the site origin instead of a wildcard", () => {
    const acao = header("Access-Control-Allow-Origin");
    expect(acao).toBeDefined();
    expect(acao).not.toBe("*");
    expect(() => new URL(acao!)).not.toThrow();
  });
});

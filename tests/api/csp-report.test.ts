import { afterEach, describe, expect, it, vi } from "vitest";

const { POST } = await import("@/app/api/csp-report/route");

afterEach(() => vi.restoreAllMocks());

function req(body: string, ip: string, type = "application/csp-report", extra: Record<string, string> = {}) {
  return new Request("http://localhost/api/csp-report", {
    method: "POST",
    headers: { "content-type": type, "x-forwarded-for": ip, ...extra },
    body,
  });
}

const legacy = JSON.stringify({
  "csp-report": {
    "document-uri": "https://iazr.tech/es?utm_source=x",
    "effective-directive": "script-src",
    "blocked-uri": "https://evil.example/x.js?token=secret#frag",
    "source-file": "https://iazr.tech/_next/static/chunks/8983.js",
    "line-number": 64,
    "column-number": 11980,
    disposition: "enforce",
  },
});

const modern = JSON.stringify([
  {
    type: "csp-violation",
    url: "https://iazr.tech/es",
    body: { documentURL: "https://iazr.tech/es", effectiveDirective: "img-src", blockedURL: "https://cdn.example/a.png?sig=1", disposition: "enforce" },
  },
]);

describe("POST /api/csp-report", () => {
  it("accepts a legacy report with 204 and logs it without query strings", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const res = await POST(req(legacy, "10.1.0.1"));
    expect(res.status).toBe(204);
    const line = String(warn.mock.calls[0]?.[0]);
    expect(line).toContain("script-src");
    expect(line).toContain("https://evil.example/x.js");
    expect(line).not.toContain("token=secret");
    expect(line).not.toContain("utm_source");
  });

  it("accepts a Reporting API batch with 204", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const res = await POST(req(modern, "10.1.0.2", "application/reports+json"));
    expect(res.status).toBe(204);
  });

  it("rejects malformed JSON with 400", async () => {
    const res = await POST(req("{not json", "10.1.0.3"));
    expect(res.status).toBe(400);
  });

  it("rejects a body that is not a CSP report with 400", async () => {
    const res = await POST(req(JSON.stringify({ hello: "world" }), "10.1.0.4"));
    expect(res.status).toBe(400);
  });

  it("rejects a body over 16 KB with 413", async () => {
    const big = JSON.stringify({ "csp-report": { "blocked-uri": "x".repeat(17_000) } });
    const res = await POST(req(big, "10.1.0.5"));
    expect(res.status).toBe(413);
  });

  it("rejects a declared length over 16 KB before reading the body", async () => {
    const res = await POST(req(legacy, "10.1.0.6", "application/csp-report", { "content-length": "50000" }));
    expect(res.status).toBe(413);
  });

  it("rejects other content types with 415", async () => {
    const res = await POST(req(legacy, "10.1.0.7", "text/plain"));
    expect(res.status).toBe(415);
  });

  it("limits each IP to 30 reports per 10 minutes", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    for (let i = 0; i < 30; i += 1) expect((await POST(req(legacy, "10.1.0.8"))).status).toBe(204);
    expect((await POST(req(legacy, "10.1.0.8"))).status).toBe(429);
  });
});

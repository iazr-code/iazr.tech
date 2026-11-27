import { describe, expect, it } from "vitest";

import { gradeFor, isPrivateAddress, parseTarget, scoreHeaders } from "@/lib/security/headers-check";
import { POST } from "@/app/api/security-check/route";

describe("anti-SSRF target validation", () => {
  it("accepts public http(s) sites and normalises bare hosts to https", () => {
    expect(parseTarget("example.com")?.toString()).toBe("https://example.com/");
    expect(parseTarget("http://www.example.org/path?q=1")?.hostname).toBe("www.example.org");
    expect(parseTarget("https://8.8.8.8")?.hostname).toBe("8.8.8.8");
  });

  it.each([
    "localhost",
    "http://localhost:3000",
    "http://127.0.0.1",
    "http://10.0.0.5",
    "http://172.16.4.1",
    "http://192.168.1.1",
    "http://169.254.169.254/latest/meta-data",
    "http://100.64.0.1",
    "http://0.0.0.0",
    "http://[::1]",
    "http://[::ffff:127.0.0.1]",
    "http://[fd00::1]",
    "http://[fe80::1]",
    "http://user:pass@example.com",
    "https://example.com:8443",
    "ftp://example.com",
    "file:///etc/passwd",
    "http://intranet",
    "http://printer.local",
    "http://db.internal",
    "javascript:alert(1)",
    "",
  ])("rejects %s", (input) => {
    expect(parseTarget(input)).toBeNull();
  });

  it("classifies private, reserved and mapped addresses", () => {
    for (const ip of ["127.0.0.1", "10.1.2.3", "172.31.255.255", "192.168.0.10", "169.254.1.1", "100.127.0.1", "198.18.0.1", "224.0.0.1", "255.255.255.255", "::", "::1", "fc00::1", "fe80::abcd", "ff02::1", "::ffff:10.0.0.1", "64:ff9b::7f00:1", "2001:db8::1"]) {
      expect(isPrivateAddress(ip), ip).toBe(true);
    }
    for (const ip of ["8.8.8.8", "1.1.1.1", "172.32.0.1", "2606:4700:4700::1111", "::ffff:8.8.8.8"]) expect(isPrivateAddress(ip), ip).toBe(false);
    expect(isPrivateAddress("not-an-ip")).toBe(true);
  });
});

describe("header scoring", () => {
  const good: Record<string, string> = {
    "strict-transport-security": "max-age=31536000; includeSubDomains",
    "content-security-policy": "default-src 'self'; script-src 'self' 'nonce-abc'; frame-ancestors 'self'",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "camera=()",
    server: "nginx",
  };

  it("gives full marks to a hardened HTTPS response", () => {
    const r = scoreHeaders((n) => good[n] ?? null, new URL("https://example.com"));
    expect(r.score).toBe(100);
    expect(gradeFor(r.score)).toBe("A");
    expect(r.findings.every((f) => f.status === "pass")).toBe(true);
  });

  it("gives nothing to plain HTTP with no headers and flags disclosure", () => {
    const r = scoreHeaders((n) => (n === "x-powered-by" ? "PHP/7.4" : null), new URL("http://example.com"));
    expect(r.score).toBe(0);
    expect(gradeFor(r.score)).toBe("F");
    expect(r.findings.find((f) => f.id === "disclosure")?.status).toBe("fail");
  });

  it("gives half credit for weak settings", () => {
    const r = scoreHeaders((n) => ({ ...good, "strict-transport-security": "max-age=600", "content-security-policy": "script-src 'self' 'unsafe-inline'", "x-frame-options": "DENY" })[n] ?? null, new URL("https://example.com"));
    expect(r.findings.find((f) => f.id === "hsts")?.status).toBe("warn");
    expect(r.findings.find((f) => f.id === "csp")?.status).toBe("warn");
    expect(r.findings.find((f) => f.id === "framing")?.status).toBe("pass");
  });
});

describe("POST /api/security-check (no network)", () => {
  const call = (body: unknown, ip = "198.51.100.7") =>
    POST(new Request("http://localhost/api/security-check", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: typeof body === "string" ? body : JSON.stringify(body) }));

  it("rejects malformed bodies and private targets before any connection", async () => {
    expect((await call("{nope", "198.51.100.1")).status).toBe(400);
    expect(((await (await call({ url: "http://localhost" }, "198.51.100.2")).json()) as { error: string }).error).toBe("invalid_url");
    expect((await call({ url: "http://169.254.169.254" }, "198.51.100.3")).status).toBe(400);
    expect((await call({ nope: true }, "198.51.100.4")).status).toBe(400);
  });

  it("rate-limits each address", async () => {
    let last = 0;
    for (let i = 0; i < 11; i += 1) last = (await call({ url: "http://127.0.0.1" }, "198.51.100.99")).status;
    expect(last).toBe(429);
  });
});

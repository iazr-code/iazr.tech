import { isIP } from "node:net";

/**
 * Security posture checker: anti-SSRF validation of the target and a passive
 * score of the public HTTP response headers. Pure functions, unit-tested; the
 * network part lives in app/api/security-check/route.ts.
 */

// ── Target validation (anti-SSRF) ─────────────────────────────────────────

const BLOCKED_SUFFIXES = [".localhost", ".local", ".internal", ".intranet", ".lan", ".home", ".corp", ".test", ".invalid", ".example", ".onion", ".arpa"];

/** Parses the visitor's input into a public http(s) URL, or null. No credentials, no custom ports, no IP literals in private ranges. */
export function parseTarget(input: string): URL | null {
  const raw = input.trim();
  if (!raw || raw.length > 2048 || /[\s\u0000-\u001f\\]/.test(raw)) return null;
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  if (url.port && url.port !== "80" && url.port !== "443") return null;
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!host || host === "localhost" || BLOCKED_SUFFIXES.some((s) => host.endsWith(s))) return null;
  const bare = host.startsWith("[") ? host.slice(1, -1) : host;
  if (isIP(bare)) {
    if (isPrivateAddress(bare)) return null;
  } else if (!host.includes(".") || !/^[a-z0-9.-]+$/.test(host)) {
    // A single-label name resolves inside private networks; non-ASCII names arrive punycoded from URL.
    return null;
  }
  url.hash = "";
  return url;
}

function v4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const v = Number(p);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n;
}

const V4_BLOCKS: Array<[string, number]> = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
];

function isPrivateV4(ip: string): boolean {
  const n = v4ToInt(ip);
  if (n === null) return true;
  return V4_BLOCKS.some(([base, bits]) => {
    const b = v4ToInt(base)!;
    const size = 2 ** (32 - bits);
    return n >= b && n < b + size;
  });
}

/** Expands an IPv6 address into eight 16-bit groups (null when malformed). */
function v6Groups(ip: string): number[] | null {
  let s = ip.toLowerCase();
  const zone = s.indexOf("%");
  if (zone >= 0) s = s.slice(0, zone);
  // An embedded IPv4 tail (::ffff:1.2.3.4) becomes two groups.
  const tail = s.match(/(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (tail) {
    const n = v4ToInt(tail[1]);
    if (n === null) return null;
    s = s.slice(0, -tail[1].length) + `${((n >>> 16) & 0xffff).toString(16)}:${(n & 0xffff).toString(16)}`;
  }
  const halves = s.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [];
  const rest = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const missing = 8 - head.length - rest.length;
  if (halves.length === 1 && missing !== 0) return null;
  if (missing < 0) return null;
  const groups = [...head, ...Array(halves.length === 2 ? missing : 0).fill("0"), ...rest];
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null;
  return groups.map((g) => parseInt(g, 16));
}

function isPrivateV6(ip: string): boolean {
  const g = v6Groups(ip);
  if (!g) return true;
  const allZeroUntil = (k: number) => g.slice(0, k).every((x) => x === 0);
  if (allZeroUntil(8)) return true; // ::
  if (allZeroUntil(7) && g[7] === 1) return true; // ::1
  // IPv4-mapped (::ffff:a.b.c.d), IPv4-compatible (::a.b.c.d) and NAT64 (64:ff9b::/96): judge the embedded IPv4.
  const v4 = `${g[6] >> 8}.${g[6] & 0xff}.${g[7] >> 8}.${g[7] & 0xff}`;
  if (allZeroUntil(5) && (g[5] === 0xffff || g[5] === 0)) return isPrivateV4(v4);
  if (g[0] === 0x64 && g[1] === 0xff9b && g.slice(2, 6).every((x) => x === 0)) return isPrivateV4(v4);
  if ((g[0] & 0xfe00) === 0xfc00) return true; // fc00::/7 unique local
  if ((g[0] & 0xffc0) === 0xfe80) return true; // fe80::/10 link local
  if ((g[0] & 0xffc0) === 0xfec0) return true; // fec0::/10 site local (deprecated)
  if ((g[0] & 0xff00) === 0xff00) return true; // ff00::/8 multicast
  if (g[0] === 0x2001 && g[1] === 0x0db8) return true; // documentation
  if (g[0] === 0x0100 && g.slice(1, 4).every((x) => x === 0)) return true; // 100::/64 discard
  if (g[0] === 0x2002) return true; // 6to4 can tunnel to private IPv4
  if (g[0] === 0x2001 && g[1] < 0x0200) return true; // 2001::/23 IETF special purpose (Teredo, ORCHID…)
  return false;
}

/** True for every address a server-side request must never reach (private, loopback, link-local, reserved). */
export function isPrivateAddress(ip: string): boolean {
  const kind = isIP(ip);
  if (kind === 4) return isPrivateV4(ip);
  if (kind === 6) return isPrivateV6(ip);
  return true;
}

// ── Header scoring ────────────────────────────────────────────────────────

export type FindingStatus = "pass" | "warn" | "fail";
export type Finding = { id: CheckId; status: FindingStatus; weight: number; earned: number; value: string | null };
export type CheckId = "https" | "hsts" | "csp" | "nosniff" | "framing" | "referrer" | "permissions" | "disclosure";

export const CHECK_WEIGHTS: Record<CheckId, number> = {
  https: 15,
  hsts: 15,
  csp: 20,
  nosniff: 10,
  framing: 10,
  referrer: 10,
  permissions: 10,
  disclosure: 10,
};

const clip = (v: string | null) => (v === null ? null : v.length > 300 ? `${v.slice(0, 300)}…` : v);

/** Scores the response headers of the final URL. Reads headers only; never the body. */
export function scoreHeaders(get: (name: string) => string | null, finalUrl: URL): { score: number; findings: Finding[] } {
  const f: Finding[] = [];
  const add = (id: CheckId, status: FindingStatus, value: string | null) => {
    const weight = CHECK_WEIGHTS[id];
    f.push({ id, status, weight, earned: status === "pass" ? weight : status === "warn" ? Math.round(weight / 2) : 0, value: clip(value) });
  };

  add("https", finalUrl.protocol === "https:" ? "pass" : "fail", finalUrl.protocol.replace(":", ""));

  const hsts = get("strict-transport-security");
  const maxAge = Number(hsts?.match(/max-age\s*=\s*"?(\d+)/i)?.[1] ?? 0);
  add("hsts", !hsts || finalUrl.protocol !== "https:" ? "fail" : maxAge >= 15_552_000 ? "pass" : "warn", hsts);

  const csp = get("content-security-policy");
  const cspRo = get("content-security-policy-report-only");
  const weakCsp = csp ? /'unsafe-inline'|'unsafe-eval'|\*(?![.\w])/.test(csp.match(/script-src[^;]*/i)?.[0] ?? csp.match(/default-src[^;]*/i)?.[0] ?? "") && !/'nonce-|'sha(256|384|512)-|'strict-dynamic'/.test(csp) : false;
  add("csp", csp ? (weakCsp ? "warn" : "pass") : cspRo ? "warn" : "fail", csp ?? cspRo);

  const nosniff = get("x-content-type-options");
  add("nosniff", nosniff?.trim().toLowerCase() === "nosniff" ? "pass" : "fail", nosniff);

  const xfo = get("x-frame-options");
  const frameAncestors = csp?.match(/frame-ancestors[^;]*/i)?.[0] ?? null;
  add("framing", frameAncestors || /^(deny|sameorigin)$/i.test(xfo?.trim() ?? "") ? "pass" : "fail", frameAncestors ?? xfo);

  const ref = get("referrer-policy");
  const strongRef = /(^|,)\s*(no-referrer|same-origin|strict-origin|strict-origin-when-cross-origin)\s*$/i.test(ref ?? "");
  add("referrer", !ref ? "fail" : strongRef ? "pass" : "warn", ref);

  const perms = get("permissions-policy");
  add("permissions", perms ? "pass" : "fail", perms);

  const server = get("server");
  const powered = get("x-powered-by");
  const aspnet = get("x-aspnet-version");
  const leaks = [powered, aspnet, server && /\d/.test(server) ? server : null].filter(Boolean).join(" · ");
  add("disclosure", powered || aspnet ? "fail" : leaks ? "warn" : "pass", leaks || null);

  const score = f.reduce((n, x) => n + x.earned, 0);
  return { score, findings: f };
}

export function gradeFor(score: number): "A" | "B" | "C" | "D" | "F" {
  if (score >= 90) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  if (score >= 40) return "D";
  return "F";
}

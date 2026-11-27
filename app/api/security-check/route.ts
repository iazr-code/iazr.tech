import { lookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import { isIP, type LookupFunction } from "node:net";
import { z } from "zod";

import { createRateLimiter, getClientIp } from "@/lib/security/rate-limit";
import { gradeFor, isPrivateAddress, parseTarget, scoreHeaders } from "@/lib/security/headers-check";

/**
 * Security posture checker (IAZR Lab). Reads the PUBLIC response headers of a
 * site and scores them. Anti-SSRF by design:
 *  · only http(s) on ports 80/443, no credentials, no private host names;
 *  · every DNS answer must be public, and the socket is pinned to the address
 *    that was validated (a second, rebinding answer cannot redirect it);
 *  · redirects are followed by hand (max 3) and each hop is validated again;
 *  · HEAD first (GET only when HEAD is refused), the body is never read;
 *  · short timeout, a per-IP rate limit and a tiny request body.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const limiter = createRateLimiter({ limit: 10, windowMs: 600_000 });
const bodySchema = z.object({ url: z.string().trim().min(3).max(2048) });
const TIMEOUT_MS = 6000;
const MAX_REDIRECTS = 3;

type Pinned = { address: string; family: 4 | 6 };
type Head = { status: number; headers: http.IncomingHttpHeaders };

function fail(status: number, error: string, headers?: HeadersInit) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

/** Resolves a host and returns one address only if EVERY address it resolves to is public. */
async function resolvePublic(hostname: string): Promise<Pinned | null> {
  const host = hostname.replace(/^\[|\]$/g, "");
  const literal = isIP(host);
  if (literal) return isPrivateAddress(host) ? null : { address: host, family: literal as 4 | 6 };
  try {
    const records = await lookup(host, { all: true, verbatim: true });
    if (!records.length || records.some((r) => isPrivateAddress(r.address))) return null;
    return { address: records[0].address, family: records[0].family as 4 | 6 };
  } catch {
    return null;
  }
}

/** A lookup that always answers with the validated address (single or `all` form). */
function pinnedLookup(pinned: Pinned): LookupFunction {
  return ((_hostname: string, options: { all?: boolean }, callback: (...args: unknown[]) => void) => {
    if (options && options.all) callback(null, [{ address: pinned.address, family: pinned.family }]);
    else callback(null, pinned.address, pinned.family);
  }) as unknown as LookupFunction;
}

function request(url: URL, pinned: Pinned, method: "HEAD" | "GET"): Promise<Head> {
  return new Promise((resolve, reject) => {
    const secure = url.protocol === "https:";
    const host = url.hostname.replace(/^\[|\]$/g, "");
    const req = (secure ? https : http).request(
      {
        protocol: url.protocol,
        hostname: host,
        port: url.port ? Number(url.port) : secure ? 443 : 80,
        path: `${url.pathname}${url.search}`,
        method,
        headers: { "user-agent": "IA-ZR-SecurityCheck/1.0 (+https://iazr.tech)", accept: "text/html,*/*;q=0.8" },
        lookup: pinnedLookup(pinned),
        ...(secure && !isIP(host) ? { servername: host } : {}),
        timeout: TIMEOUT_MS,
        agent: false,
      },
      (res) => {
        resolve({ status: res.statusCode ?? 0, headers: res.headers });
        // Headers only: the body is never read.
        res.destroy();
      }
    );
    req.on("timeout", () => req.destroy(new Error("timeout")));
    req.on("error", reject);
    req.end();
  });
}

function errorCode(e: unknown): string {
  const msg = e instanceof Error ? `${(e as NodeJS.ErrnoException).code ?? ""} ${e.message}` : "";
  if (/timeout/i.test(msg)) return "timeout";
  if (/CERT|TLS|SSL|UNABLE_TO_VERIFY|SELF_SIGNED/i.test(msg)) return "tls_error";
  return "unreachable";
}

export async function POST(req: Request) {
  const limit = limiter.check(getClientIp(req.headers));
  if (!limit.ok) return fail(429, "rate_limited", { "Retry-After": String(Math.max(1, Math.ceil(limit.retryAfterMs / 1000))) });
  if (Number(req.headers.get("content-length") ?? 0) > 4096) return fail(413, "too_large");

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail(400, "invalid_json");
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return fail(400, "invalid_url");
  let current = parseTarget(parsed.data.url);
  if (!current) return fail(400, "invalid_url");

  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      const pinned = await resolvePublic(current.hostname);
      if (!pinned) return fail(422, "blocked_address");
      let res = await request(current, pinned, "HEAD").catch(() => null);
      if (!res || res.status === 405 || res.status === 501) res = await request(current, pinned, "GET");

      const location = res.headers.location;
      if (res.status >= 300 && res.status < 400 && location) {
        let nextUrl: URL | null = null;
        try {
          nextUrl = parseTarget(new URL(String(location), current).toString());
        } catch {
          nextUrl = null;
        }
        if (!nextUrl) return fail(422, "blocked_redirect");
        current = nextUrl;
        continue;
      }

      const headers = res.headers;
      const get = (name: string) => {
        const v = headers[name];
        return v === undefined ? null : Array.isArray(v) ? v.join(", ") : String(v);
      };
      const { score, findings } = scoreHeaders(get, current);
      return Response.json(
        { url: current.toString(), status: res.status, score, grade: gradeFor(score), findings, redirects: hop, checkedAt: new Date().toISOString() },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
    return fail(422, "too_many_redirects");
  } catch (e) {
    return fail(502, errorCode(e));
  }
}

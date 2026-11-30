import { config } from "zod/v4/core";

/**
 * Zod 4 probes `new Function("")` when it builds its first object schema, to see whether it can
 * compile faster parsers. The site's CSP has no 'unsafe-eval', so in the browser the probe is blocked
 * and caught, yet it still fires a `securitypolicyviolation`. `jitless` skips the probe; browser
 * parsing already ran without compiled parsers, so nothing else changes. The server keeps them.
 *
 * Import this module first in any client module that pulls in Zod: today only the assistant's chat,
 * through the AI SDK.
 */
if (typeof window !== "undefined") config({ jitless: true });

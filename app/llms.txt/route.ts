import { buildLlmsTxt } from "@/lib/llms";

/** /llms.txt: the firm for AI agents, rendered once at build time from the catalogues. */
export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}

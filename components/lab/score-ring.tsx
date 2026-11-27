import { cn } from "@/lib/utils";

/**
 * A radial meter for one 0-100 score. The track is a lighter step of the same
 * ink, the arc carries the accent; the number and its label are text, so the
 * value never depends on colour alone.
 */
export function ScoreRing({ score, label, caption, size = 148, className }: { score: number; label: string; caption?: string; size?: number; className?: string }) {
  const s = Math.max(0, Math.min(100, Math.round(score)));
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className={cn("relative inline-grid place-items-center", className)} style={{ width: size, height: size }} role="img" aria-label={`${label}: ${s} / 100`}>
      <svg viewBox="0 0 120 120" width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" stroke="color-mix(in oklab, var(--foreground) 12%, transparent)" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="var(--c-turquesa)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${(c * s) / 100} ${c}`}
          style={{ transition: "stroke-dasharray 600ms var(--ease-out)" }}
        />
      </svg>
      <span className="absolute inset-0 grid place-content-center text-center">
        <span className="font-display text-[40px] font-semibold leading-none tracking-[-0.03em]">{s}</span>
        {caption ? <span className="mt-1 text-[13px] text-muted-foreground">{caption}</span> : null}
      </span>
    </div>
  );
}

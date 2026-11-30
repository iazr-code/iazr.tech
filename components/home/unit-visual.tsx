import { cn } from "@/lib/utils";

/**
 * A small schematic per business unit (120×48), drawn in the ground's ink with
 * one accent element. Decorative: the unit's name and line carry the meaning.
 * Motion is CSS only and stops under prefers-reduced-motion.
 */
export function UnitVisual({ icon, className }: { icon: string; className?: string }) {
  const common = { viewBox: "0 0 120 48", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, className: cn("unit-visual", className) };
  switch (icon) {
    case "bot": // agents: input → AI core → three outputs, with a travelling pulse
      return (
        <svg {...common}>
          <circle cx="12" cy="24" r="5" />
          <path d="M17 24h24" className="uv-flow" />
          <rect x="41" y="14" width="22" height="20" rx="6" />
          <circle cx="52" cy="24" r="3" className="uv-accent-fill" stroke="none" />
          <path d="M63 24c10 0 12-12 22-12h10M63 24h32M63 24c10 0 12 12 22 12h10" className="uv-flow" />
          <circle cx="104" cy="12" r="3.5" />
          <circle cx="104" cy="24" r="3.5" />
          <circle cx="104" cy="36" r="3.5" className="uv-accent" />
        </svg>
      );
    case "code": // a window with code lines and a caret
      return (
        <svg {...common}>
          <rect x="6" y="4" width="108" height="40" rx="6" />
          <path d="M6 13h108" />
          <circle cx="13" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="18" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
          <path d="M16 21h22M44 21h30M16 28h14M36 28h40M16 35h28" opacity="0.7" />
          <path d="M50 35v-6" className="uv-accent uv-blink" strokeWidth="2" />
        </svg>
      );
    case "chart": // bars rising, the last one in accent
      return (
        <svg {...common}>
          <path d="M8 42h104" opacity="0.5" />
          {[
            [16, 24],
            [32, 16],
            [48, 28],
            [64, 20],
            [80, 32],
          ].map(([x, h]) => (
            <rect key={x} x={x} y={42 - h} width="9" height={h} rx="2" className="uv-bar" />
          ))}
          <rect x="96" y="6" width="9" height="36" rx="2" className="uv-accent-fill uv-bar" stroke="none" />
        </svg>
      );
    case "shield": // radar rings with a sweep
      return (
        <svg {...common}>
          <circle cx="60" cy="24" r="20" opacity="0.5" />
          <circle cx="60" cy="24" r="12" opacity="0.7" />
          <circle cx="60" cy="24" r="4" />
          <g className="uv-sweep">
            <path d="M60 24 76 12" className="uv-accent" strokeWidth="2" />
          </g>
          <circle cx="72" cy="30" r="2.2" className="uv-accent-fill" stroke="none" />
          <path d="M14 24h20M86 24h20" opacity="0.5" />
        </svg>
      );
    case "cloud": // a cloud feeding three connected nodes
      return (
        <svg {...common}>
          <path d="M40 22a10 10 0 0 1 19-5 8 8 0 0 1 13 5 7 7 0 0 1-1 14H43a8 8 0 0 1-3-14Z" />
          <path d="M50 36v6M60 36v6M70 36v6" className="uv-flow" />
          <circle cx="20" cy="40" r="3" />
          <circle cx="100" cy="40" r="3" className="uv-accent" />
          <path d="M23 40h24M73 40h24" opacity="0.6" />
        </svg>
      );
    case "growth": // a rising line with its last point lit
      return (
        <svg {...common}>
          <path d="M8 42h104" opacity="0.5" />
          <path d="M10 38 30 32l16 4 18-12 16 4 26-20" className="uv-draw" />
          <circle cx="106" cy="8" r="3.5" className="uv-accent-fill" stroke="none" />
        </svg>
      );
    case "briefcase": // an organisation: one box leading three
      return (
        <svg {...common}>
          <rect x="48" y="4" width="24" height="12" rx="3" className="uv-accent" />
          <path d="M60 16v8M24 24h72M24 24v6M60 24v6M96 24v6" />
          <rect x="12" y="30" width="24" height="12" rx="3" />
          <rect x="48" y="30" width="24" height="12" rx="3" />
          <rect x="84" y="30" width="24" height="12" rx="3" />
        </svg>
      );
    case "landmark": // a Gantt plan
      return (
        <svg {...common}>
          <path d="M8 6v38" opacity="0.5" />
          <rect x="12" y="8" width="40" height="6" rx="3" />
          <rect x="34" y="18" width="44" height="6" rx="3" />
          <rect x="60" y="28" width="34" height="6" rx="3" className="uv-accent" />
          <rect x="82" y="38" width="28" height="6" rx="3" opacity="0.6" />
        </svg>
      );
    default: // graduation: steps with a climbing marker
      return (
        <svg {...common}>
          <path d="M8 42h22V32h22V22h22V12h22V4h16" />
          <circle cx="96" cy="7" r="3" className="uv-accent-fill" stroke="none" />
          <path d="M8 42h104" opacity="0.4" />
        </svg>
      );
  }
}

"use client";

import { useState, type KeyboardEvent } from "react";

export type Phase = { id: string; title: string; body: string; deliverable: string };

/** One schematic per phase (360×220), ink lines with turquoise accents. */
function PhaseDiagram({ id }: { id: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 360 220" className="phase-diagram" aria-hidden="true">
      {id === "diagnostico" ? (
        <g {...p}>
          {[40, 120, 200, 280].map((x, i) => (
            <g key={x}>
              <rect x={x - 26} y="92" width="52" height="36" rx="8" opacity={i === 2 ? 1 : 0.55} />
              {i < 3 ? <path d={`M${x + 26} 110h28`} opacity="0.5" /> : null}
            </g>
          ))}
          <circle cx="200" cy="110" r="44" className="pd-accent" strokeWidth="2" />
          <path d="M231 141l28 28" className="pd-accent" strokeWidth="3" />
          <path d="M60 170h80M60 182h52" opacity="0.4" />
        </g>
      ) : id === "diseno" ? (
        <g {...p}>
          <rect x="60" y="24" width="240" height="40" rx="8" />
          <rect x="60" y="90" width="110" height="40" rx="8" />
          <rect x="190" y="90" width="110" height="40" rx="8" className="pd-accent" />
          <rect x="60" y="156" width="240" height="40" rx="8" opacity="0.6" />
          <path d="M115 64v26M245 64v26M115 130v26M245 130v26" opacity="0.6" />
          <path d="M80 44h60M80 176h90M210 110h60" opacity="0.4" />
        </g>
      ) : id === "desarrollo" ? (
        <g {...p}>
          <rect x="30" y="24" width="200" height="150" rx="10" />
          <path d="M30 48h200" />
          <path d="M50 72h70M130 72h60M50 92h40M100 92h90M50 112h110M50 132h60" opacity="0.6" />
          <path d="M120 132v-12" className="pd-accent" strokeWidth="2.5" />
          {[0, 1, 2].map((k) => (
            <rect key={k} x={256} y={44 + k * 46} width="74" height="30" rx="6" opacity={k === 2 ? 1 : 0.55} className={k === 2 ? "pd-accent" : undefined} />
          ))}
          <path d="M293 74v16M293 120v16" opacity="0.5" />
        </g>
      ) : id === "validacion" ? (
        <g {...p}>
          {[0, 1, 2].map((k) => (
            <g key={k}>
              <rect x="50" y={36 + k * 46} width="26" height="26" rx="6" />
              <path d={`M56 ${50 + k * 46}l6 6 10-12`} className="pd-accent" strokeWidth="2.2" />
              <path d={`M92 ${49 + k * 46}h${150 - k * 30}`} opacity="0.6" />
            </g>
          ))}
          <rect x="50" y="176" width="260" height="14" rx="7" opacity="0.5" />
          <rect x="50" y="176" width="210" height="14" rx="7" className="pd-accent-fill" stroke="none" />
        </g>
      ) : (
        <g {...p}>
          <path d="M120 60a70 70 0 1 1-6 100" />
          <path d="M108 52l12 8-8 12" />
          <path d="M240 160a70 70 0 0 1 6-100" opacity="0.6" />
          <path d="M200 150l30-30 24 14 46-56" className="pd-accent" strokeWidth="2.2" />
          <circle cx="300" cy="78" r="5" className="pd-accent-fill" stroke="none" />
        </g>
      )}
    </svg>
  );
}

/**
 * The five-phase method as a clickable timeline: each phase swaps in its
 * schematic, one sentence and the tangible deliverable.
 */
export function MethodTimeline({ phases, labels }: { phases: Phase[]; labels: { step: string; deliverable: string; tabs: string } }) {
  const [i, setI] = useState(0);
  const n = phases.length;
  const p = phases[i];
  const onKey = (e: KeyboardEvent, k: number) => {
    const next = e.key === "ArrowRight" ? (k + 1) % n : e.key === "ArrowLeft" ? (k + n - 1) % n : -1;
    if (next < 0) return;
    e.preventDefault();
    setI(next);
    document.getElementById(`phase-tab-${phases[next].id}`)?.focus();
  };
  return (
    <div className="timeline">
      <div role="tablist" aria-label={labels.tabs} className="timeline__steps" style={{ "--p": i / (n - 1) } as React.CSSProperties}>
        {phases.map((ph, k) => (
          <button
            key={ph.id}
            id={`phase-tab-${ph.id}`}
            type="button"
            role="tab"
            aria-selected={k === i}
            aria-controls="phase-panel"
            tabIndex={k === i ? 0 : -1}
            onClick={() => setI(k)}
            onKeyDown={(e) => onKey(e, k)}
            className="timeline__step"
            data-done={k < i ? "" : undefined}
          >
            <span className="timeline__num">{String(k + 1).padStart(2, "0")}</span>
            <span className="timeline__title">{ph.title}</span>
          </button>
        ))}
      </div>
      <div id="phase-panel" role="tabpanel" aria-labelledby={`phase-tab-${p.id}`} className="timeline__panel" key={p.id}>
        <div>
          <p className="font-mono text-[13px] text-accent-text">
            {labels.step} {i + 1} / {n}
          </p>
          <h3 className="t-h3 mt-2">{p.title}</h3>
          <p className="t-lead mt-3">{p.body}</p>
          <p className="timeline__deliverable">
            <span>{labels.deliverable}</span>
            {p.deliverable}
          </p>
        </div>
        <PhaseDiagram id={p.id} />
      </div>
    </div>
  );
}

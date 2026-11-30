"use client";

import { Command } from "lucide-react";

import { emit, PAGE_EVENTS } from "@/lib/events";
import { openStudio, type StudioTab } from "@/lib/studio-store";

/**
 * The hero's "explore live" bar: one chip per studio demo (selects it and
 * scrolls to the studio) and the command palette, so the first screen leads
 * straight into something that works.
 */
export function ExploreBar({ label, commands, tabs }: { label: string; commands: string; tabs: Array<{ id: StudioTab; label: string }> }) {
  return (
    <div className="explore-bar" role="group" aria-label={label}>
      <span className="explore-bar__label">
        <span className="explore-bar__dot" aria-hidden="true" />
        {label}
      </span>
      <div className="explore-bar__chips">
        {tabs.map((t) => (
          <button key={t.id} type="button" className="explore-chip" onClick={() => openStudio(t.id)}>
            {t.label}
          </button>
        ))}
        <button type="button" className="explore-chip explore-chip--cmd" onClick={() => emit(PAGE_EVENTS.palette)} aria-keyshortcuts="Control+K Meta+K">
          <Command className="size-3.5" aria-hidden="true" />
          {commands}
          <kbd className="kbd">Ctrl K</kbd>
        </button>
      </div>
    </div>
  );
}

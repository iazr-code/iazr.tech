"use client";

import { createStore } from "@/lib/store";
import { scrollToSection } from "@/lib/agent/run";

/** The five live demos of the home studio, in tab order. */
export const STUDIO_TABS = ["nfc", "agent", "security", "bi", "quote"] as const;
export type StudioTab = (typeof STUDIO_TABS)[number];

export const studioStore = createStore<{ tab: StudioTab }>({ tab: "nfc" });

export const isStudioTab = (v: string): v is StudioTab => (STUDIO_TABS as readonly string[]).includes(v);

/** Selects a demo and brings the studio into view (the hero's "explore live" bar uses it). */
export function openStudio(tab: StudioTab): void {
  studioStore.set({ tab });
  scrollToSection("estudio");
}

"use client";

import { createStore } from "@/lib/store";

/**
 * A question another part of the page hands to the assistant (the hero
 * search). The chat takes it as a draft in its input; the visitor sends it.
 */
export const assistantStore = createStore<{ draft: string }>({ draft: "" });

export function askAssistant(question: string): void {
  assistantStore.set({ draft: question.trim().slice(0, 500) });
}

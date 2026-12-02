"use client";

import { createStore, useStore } from "@/lib/store";
import type { CityBusinessId } from "@/lib/data/city";

/**
 * Shared state of the hero city. The DOM layer (pins, chips, panel) writes it;
 * the 3D scene reads it every frame without renders. A business opened once
 * stays transformed, so the city lights up as the visitor explores.
 */
export type CityState = {
  focused: CityBusinessId | null;
  transformed: CityBusinessId[];
  goals: number;
  /** Incremented by the kick button; the scene kicks once per increment. */
  kicks: number;
  /** Businesses the hero search matches: the scene rings them, the pins turn turquoise. */
  highlight: CityBusinessId[];
};

export const cityStore = createStore<CityState>({ focused: null, transformed: [], goals: 0, kicks: 0, highlight: [] });

export function setCityHighlight(ids: CityBusinessId[]): void {
  const now = cityStore.get().highlight;
  if (now.length === ids.length && now.every((id, i) => id === ids[i])) return;
  cityStore.set({ highlight: ids });
}

export function openCityBusiness(id: CityBusinessId): void {
  cityStore.set((s) => ({ focused: id, transformed: s.transformed.includes(id) ? s.transformed : [...s.transformed, id] }));
}

export function closeCity(): void {
  cityStore.set({ focused: null });
}

export function markGoal(): void {
  cityStore.set((s) => ({ goals: s.goals + 1 }));
}

export function requestKick(): void {
  cityStore.set((s) => ({ kicks: s.kicks + 1 }));
}

export const useCity = <S,>(select: (s: CityState) => S): S => useStore(cityStore, select);

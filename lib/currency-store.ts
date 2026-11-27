"use client";

import { useEffect } from "react";

import { createStore, useStore } from "@/lib/store";
import type { CurrencyCode } from "@/lib/types/iazr";

/**
 * The visitor's display currency (COP by default, USD on request), shared by
 * every price on the site and remembered in this browser. The server always
 * renders COP; the stored choice applies right after hydration.
 */
const KEY = "iazr-currency";
export const currencyStore = createStore<{ currency: CurrencyCode }>({ currency: "COP" });

let loaded = false;
function load() {
  if (loaded) return;
  loaded = true;
  try {
    const v = window.localStorage.getItem(KEY);
    if (v === "USD" || v === "COP") currencyStore.set({ currency: v });
  } catch {
    /* storage blocked: stay on COP */
  }
}

export function setCurrency(currency: CurrencyCode): void {
  currencyStore.set({ currency });
  try {
    window.localStorage.setItem(KEY, currency);
  } catch {
    /* not persisted */
  }
}

export function useCurrency(): CurrencyCode {
  useEffect(load, []);
  return useStore(currencyStore, (s) => s.currency);
}

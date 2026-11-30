"use client";

import { Component, type ReactNode } from "react";

/**
 * Error boundary for an isolated widget: if the widget throws while rendering
 * (or its code chunk fails to load), only the widget is replaced by `fallback`
 * and the rest of the page keeps working.
 */
export class ChunkBoundary extends Component<{ children: ReactNode; fallback: (error: Error, reset: () => void) => ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.warn("[IA-ZR] widget recovered from an error:", error.message);
  }

  reset = () => this.setState({ error: null });

  render() {
    return this.state.error ? this.props.fallback(this.state.error, this.reset) : this.props.children;
  }
}

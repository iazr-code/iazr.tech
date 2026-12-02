"use client";

import { useEffect, useRef, useState } from "react";

import { splitWords } from "@/lib/motion";

/**
 * A title whose words rise in one after another the first time it scrolls
 * into view. Titles already on screen when the page loads (and every title
 * under reduced motion or without JavaScript) simply show: nothing is ever
 * hidden before the script decides it is below the fold.
 */
export function RevealWords({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<"shown" | "pending" | "in">("shown");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let first = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (first) {
          first = false;
          if (entry.isIntersecting) io.disconnect();
          else setState("pending");
          return;
        }
        if (entry.isIntersecting) {
          setState("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span ref={ref} className="rw" data-state={state}>
      {splitWords(text).map((p, k) =>
        p.kind === "space" ? (
          p.text
        ) : (
          <span key={k} className="rw__w" style={{ "--i": p.index } as React.CSSProperties}>
            {p.text}
          </span>
        )
      )}
    </span>
  );
}

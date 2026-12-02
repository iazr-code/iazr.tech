/**
 * Small pure helpers behind the site-wide motion layer (components/site/
 * interaction-layer.tsx and reveal-words.tsx), kept here so they are tested.
 */

/** True when following `href` from `current` loads another page of this site (not a hash jump, not another site). */
export function isPageNavigation(href: string, current: string): boolean {
  let target: URL;
  let here: URL;
  try {
    here = new URL(current);
    target = new URL(href, here);
  } catch {
    return false;
  }
  if (target.protocol !== "http:" && target.protocol !== "https:") return false;
  if (target.origin !== here.origin) return false;
  return target.pathname !== here.pathname;
}

export type WordPart = { kind: "word" | "space"; text: string; index: number };

/** Splits a title into words (with a running index for the stagger) and the spaces between them. */
export function splitWords(text: string): WordPart[] {
  const parts: WordPart[] = [];
  let index = 0;
  for (const chunk of text.split(/(\s+)/)) {
    if (!chunk) continue;
    if (/^\s+$/.test(chunk)) parts.push({ kind: "space", text: chunk, index: -1 });
    else parts.push({ kind: "word", text: chunk, index: index++ });
  }
  return parts;
}

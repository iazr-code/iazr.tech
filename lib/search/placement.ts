/** Which side of the field the hero search list opens on, and how tall it may grow. */
export type ListSide = "below" | "above";
export type ListPlacement = { side: ListSide; max: number };

/** Edges in viewport pixels, read from the DOM when the list opens. */
export type ListGeometry = {
  fieldTop: number;
  fieldBottom: number;
  /** The nearest ancestor that clips the list (the hero has overflow: hidden). */
  clipTop: number;
  clipBottom: number;
  /** The fixed nav's bottom edge. */
  navBottom: number;
  viewport: number;
  /** The list's tallest size: its CSS max-height. */
  tallest: number;
};

/** The list's offset from the field (`calc(100% + 8px)` in CSS) and the margin kept at the far edge. */
const GAP = 8;
const MARGIN = 12;
/** About two rows: the list never collapses below this, even on a very short screen. */
const FLOOR = 120;

/**
 * Below the field when the tallest list fits there; otherwise on the side with more room. The room
 * on each side ends at the clipping hero, the screen's edge or the fixed nav, whichever comes first,
 * and the list grows only as tall as that room.
 */
export function placeList(g: ListGeometry): ListPlacement {
  const below = Math.min(g.clipBottom, g.viewport) - g.fieldBottom - GAP - MARGIN;
  const above = g.fieldTop - Math.max(g.clipTop, g.navBottom) - GAP - MARGIN;
  const side: ListSide = below >= g.tallest || below >= above ? "below" : "above";
  const room = side === "below" ? below : above;
  return { side, max: Math.max(FLOOR, Math.min(g.tallest, Math.floor(room))) };
}

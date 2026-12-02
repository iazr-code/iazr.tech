import { describe, expect, it } from "vitest";

import { placeList, type ListGeometry } from "@/lib/search/placement";

// Measured on production at 1440×900 (2026-12-02): the field sits at 549–605 px, the hero
// (overflow: hidden) ends at the bottom of the screen, the fixed nav is 56 px tall and the
// list can grow to 440 px. Room on a side = edge − field − 8 px gap − 12 px margin.
const desktop: ListGeometry = { fieldTop: 549, fieldBottom: 605, clipTop: 0, clipBottom: 900, navBottom: 56, viewport: 900, tallest: 440 };

describe("hero search list placement", () => {
  it("opens above the field when the hero would cut it below (1440×900)", () => {
    // Below: 900 − 605 − 20 = 275 px, short of 440. Above: 549 − 56 − 20 = 473 px.
    expect(placeList(desktop)).toEqual({ side: "above", max: 440 });
  });

  it("shrinks to the room above when even that side is short (1366×768)", () => {
    // Above: 470 − 56 − 20 = 394 px. Below: 768 − 526 − 20 = 222 px.
    expect(placeList({ ...desktop, fieldTop: 470, fieldBottom: 526, clipBottom: 768, viewport: 768 })).toEqual({ side: "above", max: 394 });
  });

  it("stays below when the whole list fits under the field", () => {
    // A tablet hero is taller than the screen: 1024 − 436 − 20 = 568 px below.
    expect(placeList({ ...desktop, fieldTop: 380, fieldBottom: 436, clipBottom: 1700, viewport: 1024 })).toEqual({ side: "below", max: 440 });
  });

  it("prefers below whenever the tallest list fits there, even with more room above", () => {
    // 1300 − 756 − 20 = 524 px below is enough for 440, so 624 px above does not pull it up.
    expect(placeList({ ...desktop, fieldTop: 700, fieldBottom: 756, clipBottom: 1400, viewport: 1300 })).toEqual({ side: "below", max: 440 });
  });

  it("measures the room below to the screen's edge, not only the hero's", () => {
    // The hero runs to 2000 px but the screen ends at 900: 224 px below, 524 above.
    expect(placeList({ ...desktop, fieldTop: 600, fieldBottom: 656, clipBottom: 2000 })).toEqual({ side: "above", max: 440 });
  });

  it("never opens under the fixed nav or past the hero once the page has scrolled", () => {
    // Scrolled 300 px: the nav bounds the room above (249 − 56 − 20 = 173 px) and the
    // hero's bottom bounds it below (600 − 305 − 20 = 275 px).
    expect(placeList({ ...desktop, fieldTop: 249, fieldBottom: 305, clipTop: -300, clipBottom: 600 })).toEqual({ side: "below", max: 275 });
  });

  it("keeps about two rows on a very short screen instead of collapsing", () => {
    // 104 px below and 74 above: the list keeps its 120 px floor.
    expect(placeList({ ...desktop, fieldTop: 150, fieldBottom: 206, clipBottom: 330, viewport: 330 })).toEqual({ side: "below", max: 120 });
  });
});

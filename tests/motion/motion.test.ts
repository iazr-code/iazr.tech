import { describe, expect, it } from "vitest";

import { isPageNavigation, splitWords } from "@/lib/motion";

const here = "https://iazr.tech/es";

describe("route progress starts only for a real page change", () => {
  it("counts a link to another page of the site", () => {
    expect(isPageNavigation("/es/servicios", here)).toBe(true);
    expect(isPageNavigation("https://iazr.tech/en", here)).toBe(true);
  });

  it("ignores the same page, hash jumps and other sites", () => {
    expect(isPageNavigation("/es", here)).toBe(false);
    expect(isPageNavigation("/es#proyectos", here)).toBe(false);
    expect(isPageNavigation("https://wa.me/573229132643", here)).toBe(false);
    expect(isPageNavigation("mailto:iazr.code@gmail.com", here)).toBe(false);
  });
});

describe("titles split into words for the reveal", () => {
  it("keeps every word in order with a running index and the spaces between them", () => {
    const parts = splitWords("Nueve líneas, una sola firma");
    expect(parts.filter((p) => p.kind === "word").map((p) => p.text)).toEqual(["Nueve", "líneas,", "una", "sola", "firma"]);
    expect(parts.filter((p) => p.kind === "word").map((p) => p.index)).toEqual([0, 1, 2, 3, 4]);
    expect(parts.map((p) => p.text).join("")).toBe("Nueve líneas, una sola firma");
  });

  it("returns nothing for an empty title", () => {
    expect(splitWords("   ")).toEqual([{ kind: "space", text: "   ", index: -1 }]);
    expect(splitWords("")).toEqual([]);
  });
});

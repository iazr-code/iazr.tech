/**
 * Where the city's anchors (each business, the IA-ZR building, the drone, the
 * ball) land on screen, in CSS pixels relative to the city frame. The 3D scene
 * writes it every frame; the DOM layer reads it in its own animation frame and
 * moves the pins with transforms, so nothing re-renders 60 times a second.
 */
export type ScreenAnchor = { x: number; y: number; visible: boolean };

export const cityScreen: { anchors: Partial<Record<string, ScreenAnchor>>; live: boolean } = { anchors: {}, live: false };

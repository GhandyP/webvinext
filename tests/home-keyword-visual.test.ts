import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";

import {
  AUTO_ADVANCE_INTERVAL_MS,
  HomeKeywordVisual,
  HOME_KEYWORD_SCHEMES,
  canAutoAdvance,
  createKeywordVisualState,
  getKeywordVisualPlacement,
  keywordVisualReducer,
  shouldHandleKeywordVisualEscape,
  type HomeKeywordImage,
} from "../components/home-keyword-visual";

const twoImages: HomeKeywordImage[] = [
  { src: "/first.svg", alt: "First scheme", width: 400, height: 225, caption: "First" },
  { src: "/second.svg", alt: "Second scheme", width: 400, height: 225, caption: "Second" },
];

describe("Home keyword visual previews", () => {
  it("renders one specific local scheme for each existing perspective keyword", () => {
    expect(Object.keys(HOME_KEYWORD_SCHEMES)).toEqual([
      "People",
      "Organization",
      "Technology",
      "Practice",
    ]);

    for (const images of Object.values(HOME_KEYWORD_SCHEMES)) {
      expect(images).toHaveLength(1);
      expect(images[0]?.src).toMatch(/^\/images\/home-keywords\/.+\.svg$/);
      expect(images[0]?.alt.length).toBeGreaterThan(12);
      expect(images[0]?.width).toBeGreaterThan(0);
      expect(images[0]?.height).toBeGreaterThan(0);
      expect(images[0]?.caption?.length).toBeGreaterThan(4);
    }
  });

  it("keeps a one-image preview static and adds controls only for multiple images", () => {
    const oneImage = renderToStaticMarkup(
      createElement(HomeKeywordVisual, { label: "People" }),
    );
    const gallery = renderToStaticMarkup(
      createElement(HomeKeywordVisual, { label: "People", images: twoImages }),
    );
    const noCaption = renderToStaticMarkup(
      createElement(HomeKeywordVisual, {
        label: "People",
        images: [{
          src: "/uncaptioned.svg",
          alt: "An uncaptioned local scheme",
          width: 640,
          height: 360,
        }],
      }),
    );

    expect(oneImage).toContain('aria-expanded="false"');
    expect(oneImage).toContain('hidden=""');
    expect(oneImage).toContain("visibility:hidden");
    expect(oneImage).not.toContain("Pause People images");
    expect(oneImage).not.toContain("Next People scheme");
    expect(gallery).toContain("Pause People images");
    expect(gallery).toContain("Previous People scheme");
    expect(gallery).toContain("Next People scheme");
    expect(gallery).not.toContain('aria-live=');
    expect(noCaption).toContain('src="/uncaptioned.svg"');
    expect(noCaption).toContain('alt="An uncaptioned local scheme"');
    expect(noCaption).toContain('width="640" height="360"');
    expect(noCaption).not.toContain("<figcaption");
  });

  it("keeps the floating preview in the viewport and flips it above when needed", () => {
    const below = getKeywordVisualPlacement({
      anchor: { left: 320, top: 200, width: 80, height: 24 },
      panel: { width: 280, height: 180 },
      viewport: { width: 800, height: 600 },
    });
    const flipped = getKeywordVisualPlacement({
      anchor: { left: 760, top: 500, width: 30, height: 24 },
      panel: { width: 300, height: 240 },
      viewport: { width: 800, height: 600 },
    });
    const narrow = getKeywordVisualPlacement({
      anchor: { left: 300, top: 180, width: 20, height: 20 },
      panel: { width: 500, height: 400 },
      viewport: { width: 320, height: 240 },
    });

    expect(below).toEqual({ left: 320, top: 224, maxHeight: 364, side: "below" });
    expect(flipped).toEqual({ left: 488, top: 260, maxHeight: 488, side: "above" });
    expect(narrow).toEqual({ left: 12, top: 12, maxHeight: 168, side: "above" });
  });

  it("assigns Escape to the focused preview or the sole hovered preview", () => {
    const focusedOwner = {
      eventTargetInside: true,
      activeElementInside: true,
      activeElementIsBody: false,
      pointerWithin: false,
    };
    const competingHoveredPreview = {
      eventTargetInside: false,
      activeElementInside: false,
      activeElementIsBody: false,
      pointerWithin: true,
    };
    const hoveredOwner = {
      eventTargetInside: false,
      activeElementInside: false,
      activeElementIsBody: true,
      pointerWithin: true,
    };

    expect(shouldHandleKeywordVisualEscape(focusedOwner)).toBe(true);
    expect(shouldHandleKeywordVisualEscape(competingHoveredPreview)).toBe(false);
    expect(shouldHandleKeywordVisualEscape(hoveredOwner)).toBe(true);
    expect(shouldHandleKeywordVisualEscape({
      ...hoveredOwner,
      pointerWithin: false,
    })).toBe(false);
  });

  it("opens on hover or keyboard focus, toggles on touch, and closes on dismissal", () => {
    const initial = createKeywordVisualState(2);
    const hovered = keywordVisualReducer(initial, { type: "open" });
    const focused = keywordVisualReducer(initial, { type: "open" });
    const touchedOpen = keywordVisualReducer(initial, { type: "toggle" });
    const touchedClosed = keywordVisualReducer(touchedOpen, { type: "toggle" });
    const dismissed = keywordVisualReducer(hovered, { type: "close" });

    expect(hovered.open).toBe(true);
    expect(focused.open).toBe(true);
    expect(touchedOpen.open).toBe(true);
    expect(touchedClosed.open).toBe(false);
    expect(dismissed.open).toBe(false);
  });

  it("advances slowly only while open and eligible, and stops for reduced motion or hidden pages", () => {
    expect(AUTO_ADVANCE_INTERVAL_MS).toBe(6000);
    const initial = createKeywordVisualState(2);
    const open = keywordVisualReducer(initial, { type: "open" });

    expect(canAutoAdvance(initial)).toBe(false);
    expect(canAutoAdvance(open)).toBe(true);
    expect(keywordVisualReducer(open, { type: "advance" }).index).toBe(1);
    expect(keywordVisualReducer(initial, { type: "advance" }).index).toBe(0);

    const reduced = keywordVisualReducer(open, {
      type: "set-reduced-motion",
      value: true,
    });
    const hidden = keywordVisualReducer(open, { type: "set-visible", value: false });
    const paused = keywordVisualReducer(open, { type: "toggle-pause" });
    const interacting = keywordVisualReducer(open, {
      type: "set-interacting",
      value: true,
    });
    const focusedControl = keywordVisualReducer(open, {
      type: "set-control-focused",
      value: true,
    });
    const cooldownExpiredWhileFocused = keywordVisualReducer(focusedControl, {
      type: "release-interaction",
    });
    const stillFocusedAfterCooldown = keywordVisualReducer(cooldownExpiredWhileFocused, {
      type: "set-interacting",
      value: false,
    });
    const focusLeft = keywordVisualReducer(stillFocusedAfterCooldown, {
      type: "set-control-focused",
      value: false,
    });

    expect(cooldownExpiredWhileFocused.controlFocused).toBe(true);
    expect(cooldownExpiredWhileFocused.interacting).toBe(true);
    expect(stillFocusedAfterCooldown.interacting).toBe(true);
    expect(focusLeft.interacting).toBe(false);
    expect(canAutoAdvance(focusLeft)).toBe(true);

    for (const state of [reduced, hidden, paused, interacting, focusedControl, cooldownExpiredWhileFocused, stillFocusedAfterCooldown]) {
      expect(canAutoAdvance(state)).toBe(false);
      expect(keywordVisualReducer(state, { type: "advance" }).index).toBe(0);
    }
  });

  it("supports manual previous and next navigation without wraparound errors", () => {
    const initial = createKeywordVisualState(2);
    const last = keywordVisualReducer(initial, { type: "previous" });
    const second = keywordVisualReducer(last, { type: "next" });

    expect(last.index).toBe(1);
    expect(second.index).toBe(0);
    expect(keywordVisualReducer(createKeywordVisualState(1), { type: "next" }).index).toBe(0);
  });
});

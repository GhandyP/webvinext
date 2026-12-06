"use client";

import {
  useEffect,
  useId,
  useReducer,
  useRef,
  useState,
} from "react";
import type { FocusEvent, MouseEvent, PointerEvent } from "react";

export interface HomeKeywordImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export type HomeKeywordLabel = "People" | "Organization" | "Technology" | "Practice";

export const HOME_KEYWORD_SCHEMES: Record<HomeKeywordLabel, readonly HomeKeywordImage[]> = {
  People: [
    {
      src: "/images/home-keywords/people.svg",
      alt: "Three connected signals show a person's needs, understanding, and experience.",
      width: 640,
      height: 360,
      caption: "A person's needs, understanding, and experience belong in the same conversation.",
    },
  ],
  Organization: [
    {
      src: "/images/home-keywords/organization.svg",
      alt: "Goals, available resources, and everyday work connect and constrain one another.",
      width: 640,
      height: 360,
      caption: "Goals, resources, and everyday work shape one another.",
    },
  ],
  Technology: [
    {
      src: "/images/home-keywords/technology.svg",
      alt: "Software, data, and connected systems meet around a practical need.",
      width: 640,
      height: 360,
      caption: "Software, data, and connected systems can help with a real need.",
    },
  ],
  Practice: [
    {
      src: "/images/home-keywords/practice.svg",
      alt: "Build, maintain, and improve form a repeating cycle of practice.",
      width: 640,
      height: 360,
      caption: "Building, maintaining, and improving are connected capabilities.",
    },
  ],
};

export const AUTO_ADVANCE_INTERVAL_MS = 6000;

export interface KeywordVisualPlacementInput {
  anchor: { left: number; top: number; width: number; height: number };
  panel: { width: number; height: number };
  viewport: { width: number; height: number };
}

export interface KeywordVisualPlacement {
  left: number;
  top: number;
  maxHeight: number;
  side: "above" | "below";
}

export function getKeywordVisualPlacement({ anchor, panel, viewport }: KeywordVisualPlacementInput): KeywordVisualPlacement {
  const gutterX = Math.min(12, Math.max(0, viewport.width) / 2);
  const gutterY = Math.min(12, Math.max(0, viewport.height) / 2);
  const availableWidth = Math.max(0, viewport.width - gutterX * 2);
  const panelWidth = Math.min(Math.max(0, panel.width), availableWidth);
  const left = Math.min(
    Math.max(anchor.left, gutterX),
    Math.max(gutterX, viewport.width - gutterX - panelWidth),
  );
  const availableAbove = Math.max(0, anchor.top - gutterY);
  const availableBelow = Math.max(
    0,
    viewport.height - gutterY - (anchor.top + anchor.height),
  );
  const side = panel.height <= availableBelow || availableBelow >= availableAbove
    ? "below"
    : "above";
  const maxHeight = side === "below" ? availableBelow : availableAbove;
  const height = Math.min(Math.max(0, panel.height), maxHeight);
  const top = side === "below"
    ? anchor.top + anchor.height
    : Math.max(gutterY, anchor.top - height);

  return { left, top, maxHeight, side };
}

export interface KeywordVisualEscapeOwnership {
  eventTargetInside: boolean;
  activeElementInside: boolean;
  activeElementIsBody: boolean;
  pointerWithin: boolean;
}

export function shouldHandleKeywordVisualEscape(
  ownership: KeywordVisualEscapeOwnership,
): boolean {
  return (
    ownership.eventTargetInside ||
    ownership.activeElementInside ||
    (ownership.activeElementIsBody && ownership.pointerWithin)
  );
}

export interface KeywordVisualState {
  imageCount: number;
  open: boolean;
  index: number;
  paused: boolean;
  reducedMotion: boolean;
  visible: boolean;
  interacting: boolean;
  controlFocused: boolean;
}

export type KeywordVisualAction =
  | { type: "open" }
  | { type: "toggle" }
  | { type: "close" }
  | { type: "next" }
  | { type: "previous" }
  | { type: "advance" }
  | { type: "toggle-pause" }
  | { type: "set-reduced-motion"; value: boolean }
  | { type: "set-visible"; value: boolean }
  | { type: "set-interacting"; value: boolean }
  | { type: "set-control-focused"; value: boolean }
  | { type: "release-interaction" };

export function createKeywordVisualState(imageCount: number): KeywordVisualState {
  return {
    imageCount: Math.max(0, imageCount),
    open: false,
    index: 0,
    paused: false,
    reducedMotion: false,
    visible: true,
    interacting: false,
    controlFocused: false,
  };
}

export function canAutoAdvance(state: KeywordVisualState): boolean {
  return (
    state.imageCount > 1 &&
    state.open &&
    state.visible &&
    !state.paused &&
    !state.reducedMotion &&
    !state.interacting
  );
}

function changeIndex(state: KeywordVisualState, amount: number): KeywordVisualState {
  if (state.imageCount <= 1) return state;
  const index = (state.index + amount + state.imageCount) % state.imageCount;
  return { ...state, index };
}

export function keywordVisualReducer(
  state: KeywordVisualState,
  action: KeywordVisualAction,
): KeywordVisualState {
  switch (action.type) {
    case "open":
      return { ...state, open: true };
    case "toggle":
      return state.open
        ? { ...state, open: false, paused: false, interacting: false, controlFocused: false }
        : { ...state, open: true, paused: false };
    case "close":
      return {
        ...state,
        open: false,
        paused: false,
        interacting: false,
        controlFocused: false,
      };
    case "next":
    case "previous":
      return changeIndex(state, action.type === "next" ? 1 : -1);
    case "advance":
      return canAutoAdvance(state) ? changeIndex(state, 1) : state;
    case "toggle-pause":
      return state.imageCount > 1 ? { ...state, paused: !state.paused } : state;
    case "set-reduced-motion":
      return { ...state, reducedMotion: action.value };
    case "set-visible":
      return { ...state, visible: action.value };
    case "set-interacting":
      return { ...state, interacting: action.value || state.controlFocused };
    case "set-control-focused":
      return {
        ...state,
        controlFocused: action.value,
        interacting: action.value ? true : false,
      };
    case "release-interaction":
      return state.controlFocused ? state : { ...state, interacting: false };
  }
}

interface HomeKeywordVisualProps {
  label: HomeKeywordLabel;
  description?: string;
  images?: readonly HomeKeywordImage[];
}

interface PointerActivation {
  pointerType: string;
  wasOpen: boolean;
}

export function HomeKeywordVisual({
  label,
  description = "",
  images = HOME_KEYWORD_SCHEMES[label],
}: HomeKeywordVisualProps) {
  const [state, dispatch] = useReducer(
    keywordVisualReducer,
    images.length,
    createKeywordVisualState,
  );
  const [placement, setPlacement] = useState<KeywordVisualPlacement | null>(null);
  const instanceId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pointerActivationRef = useRef<PointerActivation | null>(null);
  const pointerWithinRef = useRef(false);
  const suppressTriggerOpenRef = useRef(false);
  const interactionTimeoutRef = useRef<number | null>(null);
  const hoverCloseTimeoutRef = useRef<number | null>(null);
  const panelId = `home-keyword-visual-${instanceId}`;
  const currentImage = images[state.index] ?? images[0];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () =>
      dispatch({ type: "set-reduced-motion", value: media.matches });
    updatePreference();
    media.addEventListener("change", updatePreference);
    return () => media.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const updateVisibility = () =>
      dispatch({ type: "set-visible", value: document.visibilityState === "visible" });
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (!canAutoAdvance(state)) return;
    const timer = window.setInterval(() => dispatch({ type: "advance" }), AUTO_ADVANCE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [state.open, state.paused, state.reducedMotion, state.visible, state.interacting, state.imageCount]);

  useEffect(() => {
    if (!state.open) {
      setPlacement(null);
      return;
    }

    const updatePlacement = () => {
      const trigger = triggerRef.current;
      const panel = panelRef.current;
      if (!trigger || !panel) return;

      const anchorRect = trigger.getBoundingClientRect();
      const panelRect = panel.getBoundingClientRect();
      setPlacement(getKeywordVisualPlacement({
        anchor: {
          left: anchorRect.left,
          top: anchorRect.top,
          width: anchorRect.width,
          height: anchorRect.height,
        },
        panel: { width: panelRect.width, height: panelRect.height },
        viewport: { width: window.innerWidth, height: window.innerHeight },
      }));
    };

    updatePlacement();
    window.addEventListener("scroll", updatePlacement, true);
    window.addEventListener("resize", updatePlacement);
    return () => {
      window.removeEventListener("scroll", updatePlacement, true);
      window.removeEventListener("resize", updatePlacement);
    };
  }, [state.open, state.index]);

  useEffect(() => {
    if (!state.open) return;

    const dismissOnOutsidePointer = (event: globalThis.PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && !rootRef.current?.contains(target)) {
        closePreview();
      }
    };
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const target = event.target;
      const ownership = shouldHandleKeywordVisualEscape({
        eventTargetInside: target instanceof Node && rootRef.current?.contains(target) === true,
        activeElementInside: rootRef.current?.contains(document.activeElement) === true,
        activeElementIsBody: document.activeElement === document.body,
        pointerWithin: pointerWithinRef.current,
      });
      if (!ownership) return;
      event.preventDefault();
      closePreview();
      focusTriggerWithoutReopening();
    };

    document.addEventListener("pointerdown", dismissOnOutsidePointer);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOnOutsidePointer);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [state.open]);

  useEffect(() => () => {
    if (interactionTimeoutRef.current !== null) {
      window.clearTimeout(interactionTimeoutRef.current);
    }
    if (hoverCloseTimeoutRef.current !== null) {
      window.clearTimeout(hoverCloseTimeoutRef.current);
    }
  }, []);

  useEffect(() => {
    if (state.open || interactionTimeoutRef.current === null) return;
    window.clearTimeout(interactionTimeoutRef.current);
    interactionTimeoutRef.current = null;
  }, [state.open]);

  function markControlInteraction() {
    dispatch({ type: "set-interacting", value: true });
    if (interactionTimeoutRef.current !== null) {
      window.clearTimeout(interactionTimeoutRef.current);
    }
    interactionTimeoutRef.current = window.setTimeout(() => {
      dispatch({ type: "release-interaction" });
      interactionTimeoutRef.current = null;
    }, 2500);
  }

  function clearControlInteraction() {
    if (interactionTimeoutRef.current !== null) {
      window.clearTimeout(interactionTimeoutRef.current);
      interactionTimeoutRef.current = null;
    }
    dispatch({ type: "set-control-focused", value: false });
  }

  function handleTriggerPointerDown(event: PointerEvent<HTMLButtonElement>) {
    pointerActivationRef.current = {
      pointerType: event.pointerType,
      wasOpen: state.open,
    };
  }

  function clearHoverCloseTimeout() {
    if (hoverCloseTimeoutRef.current !== null) {
      window.clearTimeout(hoverCloseTimeoutRef.current);
      hoverCloseTimeoutRef.current = null;
    }
  }

  function closePreview() {
    clearHoverCloseTimeout();
    setPlacement(null);
    dispatch({ type: "close" });
  }

  function handleTriggerClick(event: MouseEvent<HTMLButtonElement>) {
    const activation = pointerActivationRef.current;
    pointerActivationRef.current = null;

    if (event.detail > 0 && activation) {
      // Mouse focus opens the disclosure before click; never let that first click close it.
      if (activation.pointerType === "touch" && activation.wasOpen) closePreview();
      else dispatch({ type: "open" });
      return;
    }
    if (state.open) closePreview();
    else dispatch({ type: "toggle" });
  }

  function handleTriggerFocus() {
    if (suppressTriggerOpenRef.current) {
      suppressTriggerOpenRef.current = false;
      return;
    }
    dispatch({ type: "open" });
  }

  function handleFocusOut(event: FocusEvent<HTMLDivElement>) {
    const nextTarget = event.relatedTarget;
    if (nextTarget instanceof Node && event.currentTarget.contains(nextTarget)) return;
    closePreview();
  }

  function handlePointerEnter(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    clearHoverCloseTimeout();
    pointerWithinRef.current = true;
    dispatch({ type: "open" });
  }

  function handlePointerLeave(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    pointerWithinRef.current = false;
    if (rootRef.current?.contains(document.activeElement)) return;
    clearHoverCloseTimeout();
    hoverCloseTimeoutRef.current = window.setTimeout(() => {
      hoverCloseTimeoutRef.current = null;
      if (!rootRef.current?.contains(document.activeElement)) closePreview();
    }, 180);
  }

  function focusTriggerWithoutReopening() {
    if (document.activeElement === triggerRef.current) {
      suppressTriggerOpenRef.current = false;
      return;
    }
    suppressTriggerOpenRef.current = true;
    triggerRef.current?.focus();
  }

  function dismissAndFocusTrigger() {
    closePreview();
    focusTriggerWithoutReopening();
  }

  function handleControlFocus() {
    if (interactionTimeoutRef.current !== null) {
      window.clearTimeout(interactionTimeoutRef.current);
      interactionTimeoutRef.current = null;
    }
    dispatch({ type: "set-control-focused", value: true });
  }

  function handleControlBlur(event: FocusEvent<HTMLButtonElement>) {
    const nextTarget = event.relatedTarget;
    if (
      nextTarget instanceof HTMLButtonElement &&
      nextTarget !== triggerRef.current &&
      rootRef.current?.contains(nextTarget)
    ) return;
    clearControlInteraction();
  }

  return (
    <div
      className="home-keyword-visual"
      ref={rootRef}
      onBlur={handleFocusOut}
      data-open={state.open}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <dt>
        <button
          ref={triggerRef}
          className="home-keyword-visual__trigger"
          type="button"
          aria-label={`Open ${label} visual preview`}
          aria-controls={panelId}
          aria-expanded={state.open}
          onPointerDown={handleTriggerPointerDown}
          onPointerCancel={() => { pointerActivationRef.current = null; }}
          onClick={handleTriggerClick}
          onFocus={handleTriggerFocus}
        >
          {label}
        </button>
      </dt>
      <dd>
        {description}
        <div
          className="home-keyword-visual__panel"
          id={panelId}
          ref={panelRef}
          role="group"
          aria-label={`${label} visual preview`}
          hidden={!state.open}
          style={{
            left: placement?.left ?? 0,
            top: placement?.top ?? 0,
            maxHeight: placement?.maxHeight,
            visibility: placement ? "visible" : "hidden",
          }}
        >
          {currentImage ? (
            <figure>
              <img
                src={currentImage.src}
                alt={currentImage.alt}
                width={currentImage.width}
                height={currentImage.height}
                decoding="async"
              />
              {currentImage.caption ? <figcaption>{currentImage.caption}</figcaption> : null}
            </figure>
          ) : null}
          {images.length > 1 ? (
            <div className="home-keyword-visual__controls">
              <button
                type="button"
                aria-label={`Previous ${label} scheme`}
                onFocus={handleControlFocus}
                onBlur={handleControlBlur}
                onPointerDown={markControlInteraction}
                onKeyDown={markControlInteraction}
                onClick={() => {
                  markControlInteraction();
                  dispatch({ type: "previous" });
                }}
              >
                Previous
              </button>
              <button
                type="button"
                aria-label={`${state.paused ? "Resume" : "Pause"} ${label} images`}
                onFocus={handleControlFocus}
                onBlur={handleControlBlur}
                onPointerDown={markControlInteraction}
                onKeyDown={markControlInteraction}
                onClick={() => {
                  markControlInteraction();
                  dispatch({ type: "toggle-pause" });
                }}
              >
                {state.paused ? "Resume" : "Pause"}
              </button>
              <button
                type="button"
                aria-label={`Next ${label} scheme`}
                onFocus={handleControlFocus}
                onBlur={handleControlBlur}
                onPointerDown={markControlInteraction}
                onKeyDown={markControlInteraction}
                onClick={() => {
                  markControlInteraction();
                  dispatch({ type: "next" });
                }}
              >
                Next
              </button>
            </div>
          ) : null}
          <button
            className="home-keyword-visual__close"
            type="button"
            aria-label={`Close ${label} visual preview`}
            onFocus={handleControlFocus}
            onBlur={handleControlBlur}
            onPointerDown={markControlInteraction}
            onKeyDown={markControlInteraction}
            onClick={dismissAndFocusTrigger}
          >
            Close
          </button>
        </div>
      </dd>
    </div>
  );
}

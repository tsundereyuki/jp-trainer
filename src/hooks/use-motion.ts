"use client";

import { useEffect, useRef, type DependencyList } from "react";

// Material 3 Expressive springs, approximated with linear() (kept in step with globals.css).
const springFastSpatial =
  "linear(0, 0.104 4.8%, 0.373 10.6%, 0.744 18%, 0.94 23.4%, 1.044 28.6%, 1.078 33.3%, 1.072 38.4%, 1.032 47.4%, 0.996 59.5%, 0.992 69.5%, 1)";
const springDefaultSpatial =
  "linear(0, 0.065 4.1%, 0.244 8.8%, 0.524 14.6%, 0.818 21.6%, 1.006 27.6%, 1.081 32.8%, 1.093 37.1%, 1.069 43.2%, 1.009 54.6%, 0.99 66.2%, 1)";
const emphasizedFallback = "cubic-bezier(0.2, 0, 0, 1)";

function canAnimate(element: Element | null): element is HTMLElement {
  if (!element || typeof element.animate !== "function") return false;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function easing(spring: string) {
  return CSS.supports("animation-timing-function", "linear(0, 1)") ? spring : emphasizedFallback;
}

/**
 * Plays a staggered spring entrance on the element's children whenever deps change,
 * without remounting them, so focus and state are preserved.
 */
export function useStaggerIn<T extends HTMLElement>(deps: DependencyList) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current;
    if (!canAnimate(element)) return;
    Array.from(element.children).forEach((child, index) => {
      (child as HTMLElement).animate(
        [
          { opacity: 0, transform: "translateY(16px) scale(0.96)" },
          { opacity: 1, transform: "none" },
        ],
        {
          duration: 500,
          delay: index * 45,
          easing: easing(springDefaultSpatial),
          fill: "backwards",
        },
      );
    });
    // The caller decides when the entrance replays.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

/** Flips the element around its vertical axis when `side` changes (not on first render). */
export function useFlip<T extends HTMLElement>(side: unknown, identity: unknown) {
  const ref = useRef<T>(null);
  const previous = useRef({ side, identity });
  useEffect(() => {
    const element = ref.current;
    const last = previous.current;
    previous.current = { side, identity };
    if (!canAnimate(element)) return;
    if (last.identity !== identity) {
      // A new card is dealt in from the side.
      element.animate(
        [
          { opacity: 0, transform: "translateX(48px) rotate(3deg) scale(0.94)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 550, easing: easing(springDefaultSpatial) },
      );
    } else if (last.side !== side) {
      element.animate(
        [
          { transform: "perspective(1400px) rotateY(-88deg) scale(0.96)" },
          { transform: "perspective(1400px) rotateY(0deg) scale(1)" },
        ],
        { duration: 600, easing: easing(springFastSpatial) },
      );
    }
  }, [side, identity]);
  return ref;
}

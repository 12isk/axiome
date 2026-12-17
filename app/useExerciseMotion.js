"use client";

import { useEffect } from "react";
import { gsap } from "gsap";

// Draw a short rule before revealing the new material beneath it.
export function useExerciseMotion(ref, change, selector, enabled = true) {
  useEffect(() => {
    const root = ref.current;
    if (!enabled || !root || root.closest(".quiet")) return;
    const targets = [...root.querySelectorAll(selector)].slice(0, 6);
    if (!targets.length) return;

    const preferences = gsap.matchMedia();
    preferences.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .fromTo(root, { "--axiome-rule": 0.18 }, { "--axiome-rule": 1, duration: 0.36 }, 0)
        .from(targets, {
          y: 6,
          opacity: 0.45,
          duration: 0.28,
          stagger: 0.045,
          clearProps: "transform,opacity",
        }, 0.045);
    });
    return () => preferences.revert();
  }, [ref, change, selector, enabled]);
}

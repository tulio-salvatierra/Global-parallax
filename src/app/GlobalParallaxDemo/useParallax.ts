"use client";
import React, { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * useDataParallax
 *
 * Reusable React hook for attribute-driven parallax effects using GSAP + ScrollTrigger.
 *
 * Usage:
 *   const rootRef = useRef<HTMLElement>(null);
 *   useDataParallax(rootRef);
 *   return <div ref={rootRef}> ... </div>
 *
 * Supported data attributes:
 *   [data-parallax="trigger"]            – required trigger element
 *   [data-parallax="target"]             – optional child to animate
 *   [data-parallax-direction]             – "vertical" (default) or "horizontal"
 *   [data-parallax-scrub]                 – true | false | number (seconds)
 *   [data-parallax-start]                 – start offset (%), default: 20
 *   [data-parallax-end]                   – end offset (%), default: -20
 *   [data-parallax-scroll-start]          – ScrollTrigger start, default: "top bottom"
 *   [data-parallax-scroll-end]            – ScrollTrigger end, default: "bottom top"
 *   [data-parallax-disable]               – "mobile" | "mobileLandscape" | "tablet"
 */
export function useDataParallax<T extends HTMLElement = HTMLElement>(root: React.RefObject<T>) {
  useLayoutEffect(() => {
    if (!root.current || typeof window === "undefined") return;

    const el = root.current;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      document.querySelectorAll<HTMLElement>('[data-parallax="trigger"]').forEach((trigger) => {
        // Determine if this trigger should be disabled based on breakpoints
        // const disable = trigger.getAttribute("data-parallax-disable");

        // // Use matchMedia conditions
        // if (
        //   (disable === "mobile" && mm?.conditions?.isMobile) ||
        //   (disable === "mobileLandscape" && mm?.conditions?.isMobileLandscape) ||
        //   (disable === "tablet" && mm?.conditions?.isTablet)
        // ) {
        //   return;
        // }

        // Target to animate (defaults to trigger)
        const target = trigger.querySelector<HTMLElement>('[data-parallax="target"]') || trigger;

        // Direction (xPercent vs yPercent)
        const direction = trigger.getAttribute("data-parallax-direction") || "vertical";
        const prop = direction === "horizontal" ? "xPercent" : "yPercent";

        // Scrub behavior
        const scrubAttr = trigger.getAttribute("data-parallax-scrub");
        let scrub: boolean | number = true;
        if (scrubAttr) {
          if (scrubAttr === "true") scrub = true;
          else if (scrubAttr === "false") scrub = false;
          else {
            const n = parseFloat(scrubAttr);
            scrub = isNaN(n) ? true : n;
          }
        }

        // Start and end offsets (in %)
        const startVal = trigger.getAttribute("data-parallax-start") !== null
          ? parseFloat(trigger.getAttribute("data-parallax-start")!)
          : 20;

        const endVal = trigger.getAttribute("data-parallax-end") !== null
          ? parseFloat(trigger.getAttribute("data-parallax-end")!)
          : -20;

        // ScrollTrigger positions
        const scrollStartRaw = trigger.getAttribute("data-parallax-scroll-start") || "top bottom";
        const scrollEndRaw = trigger.getAttribute("data-parallax-scroll-end") || "bottom top";

        const scrollStart = `clamp(${scrollStartRaw})`;
        const scrollEnd = `clamp(${scrollEndRaw})`;

        // Create parallax tween
        gsap.fromTo(
          target,
          { [prop]: startVal },
          {
            [prop]: endVal,
            ease: "none",
            scrollTrigger: {
              trigger,
              start: scrollStart,
              end: scrollEnd,
              scrub,
              // markers: true, // uncomment for debugging
            },
          }
        );
      });
    }, el);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [root]);
}


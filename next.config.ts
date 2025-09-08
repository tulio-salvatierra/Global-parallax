"use client";
import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type DisableBreakpoint = "mobile" | "mobileLandscape" | "tablet";

export type UseDataParallaxOptions = {
  /**
   * Root element that contains your `[data-parallax="trigger"]` nodes.
   * Typically a ref passed into your component.
   */
  root: React.RefObject<HTMLElement>;
  /**
   * Respect reduced motion user preference. Default: true.
   */
  respectReducedMotion?: boolean;
  /**
   * Media query map used for responsive disabling.
   */
  breakpoints?: {
    mobile: string; // default: (max-width: 480px)
    mobileLandscape: string; // default: (max-width: 768px)
    tablet: string; // default: (max-width: 1024px)
  };
};

/**
 * Hook: useDataParallax
 *
 * Scans a root element for `[data-parallax="trigger"]` and builds GSAP ScrollTrigger parallax tweens.
 *
 * Data API (on the TRIGGER element unless otherwise noted):
 *  - [data-parallax="trigger"] (required)
 *  - [data-parallax="target"] (optional child; defaults to trigger)
 *  - [data-parallax-direction] = "horizontal" | "vertical" (default: vertical)
 *  - [data-parallax-scrub] = true | false | number seconds (default: true)
 *  - [data-parallax-scroll-start] (default: "top bottom")
 *  - [data-parallax-scroll-end]   (default: "bottom top")
 *  - [data-parallax-start] = number percent (default: 20)
 *  - [data-parallax-end]   = number percent (default: -20)
 *  - [data-parallax-disable] = "tablet" | "mobileLandscape" | "mobile" (optional)
 */
export function useDataParallax({
  root,
  respectReducedMotion = true,
  breakpoints = {
    mobile: "(max-width: 480px)",
    mobileLandscape: "(max-width: 768px)",
    tablet: "(max-width: 1024px)",
  },
}: UseDataParallaxOptions) {
  useLayoutEffect(() => {
    if (!root.current || typeof window === "undefined") return;
    if (
      respectReducedMotion &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return; // Bail for users who prefer less motion
    }

    const el = root.current;

    const defaults = {
      direction: "vertical" as "vertical" | "horizontal",
      scrub: true as boolean | number,
      scrollStart: "top bottom",
      scrollEnd: "bottom top",
      start: 20,
      end: -20,
    };

    const parseScrub = (value: string | null | undefined): boolean | number => {
      if (value == null || value === "") return defaults.scrub;
      if (value === "true") return true;
      if (value === "false") return false;
      const n = Number(value);
      return isNaN(n) ? defaults.scrub : n; // number of seconds
    };

    const mm = gsap.matchMedia();

    // We create one gsap.context for clean cleanup and selector scoping
    const ctx = gsap.context(() => {
      const triggersAll = el.querySelectorAll<HTMLElement>('[data-parallax="trigger"]');

      // Bucket triggers by disable mode for matchMedia control
      const groups: Record<DisableBreakpoint | "none", HTMLElement[]> = {
        mobile: [],
        mobileLandscape: [],
        tablet: [],
        none: [],
      };

      triggersAll.forEach((t) => {
        const disable = (t.getAttribute("data-parallax-disable") as DisableBreakpoint) || "none";
        (groups[disable] || groups.none).push(t);
      });

      const buildFor = (subset: HTMLElement[]) => {
        subset.forEach((trigger) => {
          const target =
            trigger.querySelector<HTMLElement>('[data-parallax="target"]') || trigger;

          const dir = (trigger.getAttribute("data-parallax-direction") || defaults.direction) as
            | "vertical"
            | "horizontal";
          const prop = dir === "horizontal" ? "xPercent" : "yPercent";

          const scrub = parseScrub(trigger.getAttribute("data-parallax-scrub"));

          const startVal = parseFloat(
            trigger.getAttribute("data-parallax-start") ?? String(defaults.start)
          );
          const endVal = parseFloat(
            trigger.getAttribute("data-parallax-end") ?? String(defaults.end)
          );

          const scrollStart =
            trigger.getAttribute("data-parallax-scroll-start") ?? defaults.scrollStart;
          const scrollEnd =
            trigger.getAttribute("data-parallax-scroll-end") ?? defaults.scrollEnd;

          gsap.fromTo(
            target,
            { [prop]: startVal },
            {
              [prop]: endVal,
              ease: "none",
              scrollTrigger: {
                trigger,
                start: `clamp(${scrollStart})`,
                end: `clamp(${scrollEnd})`,
                scrub,
              },
            }
          );
        });
      };

      // Always-on triggers (no disable attr)
      if (groups.none.length) buildFor(groups.none);

      // Triggers disabled on tablet or smaller → run only above tablet MQ
      if (groups.tablet.length)
        mm.add(`(min-width: ${breakpoints.tablet.match(/\d+/) ? "1025px" : "1025px"})`, () =>
          buildFor(groups.tablet)
        );

      // Triggers disabled on mobileLandscape → run above 768px
      if (groups.mobileLandscape.length)
        mm.add("(min-width: 769px)", () => buildFor(groups.mobileLandscape));

      // Triggers disabled on mobile → run above 480px
      if (groups.mobile.length) mm.add("(min-width: 481px)", () => buildFor(groups.mobile));
    }, el);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [root, respectReducedMotion, breakpoints.mobile, breakpoints.mobileLandscape, breakpoints.tablet]);
}
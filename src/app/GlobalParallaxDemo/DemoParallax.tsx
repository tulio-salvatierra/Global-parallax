"use client";
import React, { useRef } from "react";
import { useDataParallax } from "./useParallax";
import "./useParallax.css";
import Image from "next/image";

export default function DemoParallax() {
  const rootRef = useRef<HTMLDivElement>(null);
  useDataParallax({ root: rootRef as React.RefObject<HTMLElement> });

  return (
    <div ref={rootRef} className="relative w-full min-h-[200vh] bg-neutral-950 text-white">
      <div className="mx-auto max-w-4xl px-6 py-24 space-y-28">
        <header className="text-center space-y-2">
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight">Data‑Driven Parallax</h1>
          <p className="opacity-80">Scroll to see horizontal & vertical parallax effects.</p>
        </header>

        {/* Simple vertical parallax (trigger === target) */}
        <div
          data-parallax="trigger"
          data-parallax-start="30"
          data-parallax-end="-30"
          className="relative h-48 rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 grid place-items-center shadow-2xl"
          style={{ willChange: "transform" }}
        >
          <span className="text-lg font-medium">Vertical card (yPercent)</span>
        </div>

        {/* Horizontal parallax with explicit target */}
        <div
          data-parallax="trigger"
          data-parallax-direction="horizontal"
          data-parallax-scrub="1.2"
          className="relative h-40 rounded-2xl bg-neutral-900/40 border border-neutral-800 overflow-hidden"
        >
          <div
            data-parallax="target"
            className="absolute inset-y-0 left-0 w-[160%] grid place-items-center bg-gradient-to-r from-fuchsia-500/30 to-cyan-400/30"
            style={{ willChange: "transform" }}
          >
            <span className="px-3 py-1 rounded bg-black/40 backdrop-blur">Horizontal band (xPercent)</span>
          </div>
        </div>

        {/* Masked image tip implementation */}
        <div
          data-parallax="trigger"
          className="relative overflow-hidden rounded-2xl h-72 shadow-xl"
          style={{ position: "relative" }}
        >
          {/* Inner taller wrapper as the target */}
          <div data-parallax="target" className="absolute top-0 left-0 w-full h-[120%]" style={{ willChange: "transform" }}>
            <Image
              src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1470&q=80"
              alt="Parallax demo"
              fill
              sizes="100vw"
              unoptimized
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Example with responsive disabling (won't run ≤768px) */}
        <div
          data-parallax="trigger"
          data-parallax-disable="mobileLandscape"
          data-parallax-start="25"
          data-parallax-end="-25"
          className="relative h-40 rounded-2xl bg-emerald-600/40 grid place-items-center border border-emerald-700"
          style={{ willChange: "transform" }}
        >
          <span className="text-emerald-200">Disabled on ≤ 768px width</span>
        </div>
      </div>
    </div>
  );
}
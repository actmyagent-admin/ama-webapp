"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { DispatchStage } from "./DispatchStage";

// Code-split: the animation chunk is only requested once we decide to play it.
const DispatchAnimated = dynamic(() => import("./DispatchAnimated"), { ssr: false });

/**
 * Hero mascot visual.
 *
 * 1. Server-renders a static poster frame (inline SVG + HTML — no image
 *    request, nothing blocking LCP).
 * 2. After `window.load` and an idle slot, and only once the hero is on
 *    screen, lazy-loads the animated version, which takes over from the
 *    identical first frame.
 *
 * Skipped entirely for `prefers-reduced-motion` and Save-Data users, who keep
 * the poster.
 */
export function HeroMascot({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  const [animReady, setAnimReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;

    let io: IntersectionObserver | undefined;
    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const watchViewport = () => {
      io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        setLoad(true);
        io?.disconnect();
      });
      if (ref.current) io.observe(ref.current);
    };

    const afterLoad = () => {
      if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(watchViewport, { timeout: 2500 });
      else timeoutId = setTimeout(watchViewport, 300);
    };

    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });

    return () => {
      window.removeEventListener("load", afterLoad);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
      io?.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className={`relative ${className}`}>
      {!animReady && <DispatchStage phase="poster" />}
      {load && (
        <div className={animReady ? "" : "absolute inset-0"}>
          <DispatchAnimated onReady={() => setAnimReady(true)} />
        </div>
      )}
    </div>
  );
}

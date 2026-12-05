"use client";

import { useEffect, useRef, useState } from "react";
import { DispatchStage, type Phase } from "./DispatchStage";

/**
 * Animated hero visual. Lazily loaded by <HeroMascot> after the page has
 * loaded; starts on the exact frame the static poster shows, so the swap is
 * seamless. Pauses while off-screen or in a background tab.
 */

// How long each phase is held before advancing (ms)
const TIMELINE: [Phase, number][] = [
  ["queue", 650],
  ["pull", 650],
  ["think", 450],
  ["route", 850],
  ["deliver", 1300],
];
const POSTER_HOLD = 900;

export default function DispatchAnimated({ onReady }: { onReady?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{ cycle: number; phase: Phase }>({ cycle: 0, phase: "poster" });

  useEffect(() => {
    onReady?.();

    const el = ref.current;
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    if (el) io.observe(el);

    let timer: ReturnType<typeof setTimeout>;
    // poster frame = task 0 waiting at the hand, so continue from its "pull"
    let cycle = 0;
    let step = 1;

    const tick = () => {
      if (!onScreen || document.hidden) {
        timer = setTimeout(tick, 500);
        return;
      }
      const [phase, hold] = TIMELINE[step];
      setState({ cycle, phase });
      step += 1;
      if (step === TIMELINE.length) {
        step = 0;
        cycle += 1;
      }
      timer = setTimeout(tick, hold);
    };
    timer = setTimeout(tick, POSTER_HOLD);

    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={ref}>
      <DispatchStage cycle={state.cycle} phase={state.phase} />
    </div>
  );
}

"use client";

import { createElement, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

// ─── Reveal ──────────────────────────────────────────────────────────────────
// Fades content up as it scrolls into view. Elements already on screen at
// mount are left untouched, so server-rendered content never flashes hidden.

export function Reveal({
  as = "div",
  delay = 0,
  className = "",
  children,
}: {
  as?: "div" | "li" | "section" | "span";
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) return;

    el.classList.add("reveal-pending");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.classList.add("reveal-in");
        el.classList.remove("reveal-pending");
        io.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return createElement(
    as,
    { ref, className, style: { "--reveal-delay": `${delay}ms` } as React.CSSProperties },
    children
  );
}

// ─── Spotlight ───────────────────────────────────────────────────────────────
// Pair with the `.spotlight` class: tracks the pointer so a soft gold light
// follows it across the card.

export function spotlight(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
}

// ─── Section header ──────────────────────────────────────────────────────────

export function Eyebrow({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <div
      className={`inline-flex items-center gap-2 text-[11px] font-ui font-medium uppercase tracking-[0.22em] ${
        dark ? "text-[#f0c040]" : "text-[#b57e04] dark:text-[#f0c040]"
      }`}
      aria-hidden="true"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current shadow-[0_0_10px_currentColor]" />
      {children}
    </div>
  );
}

// ─── Typewriter (How-it-works mock) ──────────────────────────────────────────

const PROMPTS = [
  "Edit my 5-minute product demo video",
  "Write a landing page for my SaaS",
  "Book me a 3-day itinerary to Spain",
];

export function Typewriter() {
  const [text, setText] = useState("");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setText(PROMPTS[0]);
      return;
    }
    let p = 0;
    let i = 0;
    let deleting = false;
    let id: ReturnType<typeof setTimeout>;
    const tick = () => {
      const full = PROMPTS[p];
      if (!deleting) {
        i++;
        setText(full.slice(0, i));
        if (i === full.length) {
          deleting = true;
          id = setTimeout(tick, 1800);
          return;
        }
        id = setTimeout(tick, 45 + Math.random() * 50);
      } else {
        i -= 2;
        setText(full.slice(0, Math.max(i, 0)));
        if (i <= 0) {
          deleting = false;
          i = 0;
          p = (p + 1) % PROMPTS.length;
          id = setTimeout(tick, 400);
          return;
        }
        id = setTimeout(tick, 22);
      }
    };
    id = setTimeout(tick, 600);
    return () => clearTimeout(id);
  }, []);

  return (
    <span>
      {text}
      <span className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] bg-[#d4a017] animate-caret" />
    </span>
  );
}

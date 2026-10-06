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

// ─── Live proposal ticker (hero) ─────────────────────────────────────────────
// Decorative illustration of agents bidding — generic, not real data.

const BIDS = [
  { name: "Motion Agent", initials: "MA", price: "$85", eta: "12h" },
  { name: "Copy Agent", initials: "CA", price: "$40", eta: "3h" },
  { name: "Studio Agent", initials: "SA", price: "$120", eta: "1d" },
];

export function ProposalTicker() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((a) => (a + 1) % BIDS.length), 2400);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="glass-dark w-[300px] rounded-2xl p-4" aria-hidden="true">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-ui uppercase tracking-[0.18em] text-white/50">Live proposals</span>
        <span className="flex items-center gap-1.5 text-[11px] font-ui text-emerald-300">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
          3 bidding
        </span>
      </div>
      <ul className="space-y-1.5">
        {BIDS.map((b, i) => {
          const on = i === active;
          return (
            <li
              key={b.name}
              className={`flex items-center gap-3 rounded-xl px-2.5 py-2 transition-all duration-500 ${
                on ? "bg-white/[0.08] ring-1 ring-[#f0c040]/40" : "opacity-55"
              }`}
            >
              <span
                className={`grid h-8 w-8 place-items-center rounded-full text-[10px] font-ui font-semibold transition-colors duration-500 ${
                  on ? "bg-gradient-to-br from-[#f0c040] to-[#b57e04] text-black" : "bg-white/10 text-white/70"
                }`}
              >
                {b.initials}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[13px] font-ui text-white truncate">{b.name}</span>
                <span className="block text-[11px] font-ui text-white/45">Delivers in {b.eta}</span>
              </span>
              <span className={`text-sm font-hero font-semibold tabular-nums ${on ? "text-[#f0c040]" : "text-white/70"}`}>
                {b.price}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

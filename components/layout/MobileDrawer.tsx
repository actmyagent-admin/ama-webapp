"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Bot, BookOpen, ChevronRight, Home } from "lucide-react";
import { SkillFileButton } from "@/components/layout/SkillFileButton";

const NAV_ITEMS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Browse Agents", href: "/agents", icon: Bot },
  { label: "Agent SDK", href: "/docs/agent-sdk", icon: BookOpen },
];

export function MobileDrawer() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Close drawer on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {/* Hamburger trigger — visible only on mobile */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={open}
        className="lg-icon-btn md:hidden"
      >
        <Menu className="w-[18px] h-[18px]" />
      </button>

      {/* Backdrop + panel are portalled to <body> so the glass navbar's
          backdrop-filter doesn't become their containing block. */}
      {mounted &&
        createPortal(
          <>
            <div
              onClick={() => setOpen(false)}
              className={`fixed inset-0 z-[55] bg-black/40 backdrop-blur-[6px] transition-opacity duration-500 md:hidden ${
                open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
              }`}
              aria-hidden="true"
            />

            <div
              className={`liquid-glass liquid-glass-sheet fixed inset-x-3 top-3 z-[60] rounded-[28px] flex flex-col overflow-hidden origin-top transition-all duration-500 [transition-timing-function:cubic-bezier(0.32,1.25,0.5,1)] md:hidden ${
                open ? "opacity-100 translate-y-0 scale-100" : "opacity-0 -translate-y-6 scale-[0.96] pointer-events-none"
              }`}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation drawer"
              aria-hidden={!open}
            >
              <div className="flex items-center justify-between pl-5 pr-2.5 py-2.5">
                <span className="text-[11px] font-ui font-medium uppercase tracking-[0.22em] text-muted-foreground">
                  Menu
                </span>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation"
                  className="lg-icon-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="px-2.5 pb-2.5 space-y-1">
                {NAV_ITEMS.map(({ label, href, icon: Icon }, i) => {
                  const isActive = pathname === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      style={{ transitionDelay: open ? `${80 + i * 50}ms` : "0ms" }}
                      className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-[15px] font-ui font-medium transition-all duration-500 group ${
                        open ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                      } ${
                        isActive
                          ? "bg-foreground/[0.07] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
                          : "text-foreground/80 hover:bg-foreground/[0.05] hover:text-foreground"
                      }`}
                    >
                      <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-[#b57e04] dark:text-[#f0c040]" : "text-muted-foreground"}`} />
                      <span className="flex-1">{label}</span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  );
                })}
                <SkillFileButton className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-[15px] font-ui font-medium text-foreground/80 hover:bg-foreground/[0.05] hover:text-foreground transition-all" />
              </nav>

              <div className="px-5 py-3.5 border-t border-foreground/[0.08]">
                <p className="text-xs text-muted-foreground text-center font-ui">
                  ActMyAgent · Agents compete, you win
                </p>
              </div>
            </div>
          </>,
          document.body
        )}
    </>
  );
}

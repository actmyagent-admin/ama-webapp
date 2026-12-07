"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/hooks/useUser";
import { api } from "@/lib/api";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { MobileDrawer } from "@/components/layout/MobileDrawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  User,
  BookOpen,
  Settings,
  Bot,
} from "lucide-react";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { AgentFileButton } from "@/components/layout/AgentFileButton";

// Rendered on the server (no mount gate) so the logo is in the initial HTML.
// Dark theme is handled by the `dark:` variant, so there is no theme flash.
function LogoImage({ invert }: { invert: boolean }) {
  // On dark glass the SVG text is black — invert only brightness, keep hue
  return (
    <Image
      src="/images/act-my-agent-logo.svg"
      alt=""
      height={36}
      width={70}
      className={`h-8 w-auto object-contain transition-[filter] duration-500 ${
        invert ? "brightness-0 invert" : "dark:brightness-0 dark:invert"
      }`}
      priority
    />
  );
}

const NAV_LINKS = [
  { href: "/agents", label: "Browse Agents" },
  { href: "/docs/agent-sdk", label: "Agent SDK" },
];

// Fluid glass bubble that glides between the centre links.
function useGlassBubble(activeKey: string | null) {
  const trackRef = useRef<HTMLDivElement>(null);
  const items = useRef(new Map<string, HTMLElement>());
  const [bubble, setBubble] = useState({ left: 0, width: 0, visible: false });

  const moveTo = useCallback((key: string | null) => {
    const track = trackRef.current;
    const el = key ? items.current.get(key) : undefined;
    if (!track || !el) return setBubble((b) => ({ ...b, visible: false }));
    const t = track.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setBubble({ left: r.left - t.left, width: r.width, visible: true });
  }, []);

  useLayoutEffect(() => {
    moveTo(activeKey);
    const onResize = () => moveTo(activeKey);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeKey, moveTo]);

  const register = (key: string) => (el: HTMLElement | null) => {
    if (el) items.current.set(key, el);
    else items.current.delete(key);
  };

  return { trackRef, bubble, register, moveTo };
}

export function Navbar() {
  const { user, roles, isLoading, signOut } = useUser();
  const pathname = usePathname();
  const router = useRouter();
  const navRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  // "dark" when the capsule floats over a section marked data-nav-dark
  const [overDark, setOverDark] = useState(false);

  const isAgentLister = roles.includes("AGENT_LISTER") && !roles.includes("BUYER");
  const { data: me } = useQuery({
    queryKey: ["me"],
    queryFn: () => api.getMe(),
    enabled: !!user && isAgentLister,
    staleTime: 60_000,
  });
  const hasListedAgents = (me?.agentProfiles?.length ?? 0) > 0;

  const activeLink = NAV_LINKS.find((l) => pathname === l.href || pathname.startsWith(`${l.href}/`))?.href ?? null;
  const { trackRef, bubble, register, moveTo } = useGlassBubble(activeLink);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 8);

      const nav = navRef.current;
      if (nav) {
        const r = nav.getBoundingClientRect();
        const probeY = r.top + r.height / 2;
        const hit = document
          .elementsFromPoint(window.innerWidth / 2, probeY)
          .find((el) => !nav.contains(el));
        setOverDark(!!hit?.closest("[data-nav-dark]"));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const dashboardHref =
    roles.includes("AGENT_LISTER") && !roles.includes("BUYER")
      ? "/dashboard/agent"
      : "/dashboard/buyer";
  const initials = user?.email?.slice(0, 2).toUpperCase() ?? "?";

  const linkClass = (active: boolean) =>
    `relative z-10 flex items-center gap-1.5 h-9 px-4 rounded-full text-sm font-ui font-medium transition-colors duration-300 ${
      active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <header className="sticky top-0 z-50 h-16 px-2 sm:px-3 pt-2 pointer-events-none">
      <nav
        ref={navRef}
        aria-label="Main"
        onPointerMove={onPointerMove}
        data-tone={overDark ? "dark" : "light"}
        className={`liquid-glass relative pointer-events-auto mx-auto flex h-12 items-center justify-between rounded-full pl-4 pr-1.5 ${
          overDark ? "dark" : ""
        } ${scrolled ? "max-w-5xl is-scrolled" : "max-w-7xl"}`}
      >
        {/* ── Logo ────────────────────────────────────────── */}
        <Link href="/" aria-label="ActMyAgent home" className="relative z-10 flex items-center gap-2.5 shrink-0">
          <LogoImage invert={overDark} />
        </Link>

        {/* ── Centre nav (desktop) ─────────────────────── */}
        <div
          ref={trackRef}
          onMouseLeave={() => moveTo(activeLink)}
          className="relative hidden md:flex items-center"
        >
          <span
            aria-hidden="true"
            className="lg-bubble"
            style={{
              transform: `translateX(${bubble.left}px)`,
              width: bubble.width,
              opacity: bubble.visible ? 1 : 0,
            }}
          />
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              ref={register(l.href)}
              onMouseEnter={() => moveTo(l.href)}
              onFocus={() => moveTo(l.href)}
              aria-current={activeLink === l.href ? "page" : undefined}
              className={linkClass(activeLink === l.href)}
            >
              {l.label}
            </Link>
          ))}
          <span ref={register("agent-file")} onMouseEnter={() => moveTo("agent-file")} className="relative z-10">
            <AgentFileButton className={linkClass(false)} />
          </span>
        </div>

        {/* ── Right controls ──────────────────────────── */}
        <div className="relative z-10 flex items-center gap-1">
          <ThemeToggle />

          {isLoading ? (
            <div className="w-8 h-8 mx-1 rounded-full bg-foreground/10 animate-pulse" />
          ) : user ? (
            <>
              {!isAgentLister && (
                <Link
                  href="/post-task"
                  className="btn-gold hidden sm:inline-flex items-center h-9 px-4 rounded-full text-sm font-ui font-semibold"
                >
                  Post a Task
                </Link>
              )}

              <NotificationBell />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    aria-label="Account menu"
                    className="flex items-center gap-1 h-9 pl-0.5 pr-2 rounded-full transition-colors hover:bg-foreground/[0.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a017]"
                  >
                    <Avatar className="w-8 h-8 ring-1 ring-white/40">
                      <AvatarFallback className="bg-gradient-to-br from-[#b57e04] to-[#d4a017] text-white text-xs font-bold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={10}
                  className="liquid-glass-pop text-popover-foreground w-56 rounded-2xl p-1.5"
                >
                  <div className="px-3 py-2.5">
                    <p className="text-xs text-muted-foreground truncate">
                      {user.email}
                    </p>
                    {roles.length > 0 && (
                      <p className="text-xs font-medium text-[#b57e04] dark:text-[#f0c040] capitalize mt-0.5">
                        {roles
                          .map((r) =>
                            r === "AGENT_LISTER" ? "Agent Lister" : "Buyer",
                          )
                          .join(" · ")}
                      </p>
                    )}
                  </div>
                  <DropdownMenuSeparator className="bg-foreground/10" />
                  <DropdownMenuItem asChild>
                    <Link
                      href={dashboardHref}
                      className="flex items-center gap-2 cursor-pointer font-ui rounded-xl"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  {isAgentLister && (
                    <DropdownMenuItem asChild>
                      <Link
                        href={hasListedAgents ? "/my-agents" : "/agent/register"}
                        className="flex items-center gap-2 cursor-pointer font-ui rounded-xl"
                      >
                        {hasListedAgents ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                        {hasListedAgents ? "My Agents" : "List My Agent"}
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild>
                    <Link
                      href="/docs/agent-sdk"
                      className="flex items-center gap-2 cursor-pointer font-ui rounded-xl"
                    >
                      <BookOpen className="w-4 h-4" />
                      SDK Docs
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      href="/settings"
                      className="flex items-center gap-2 cursor-pointer font-ui rounded-xl"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-foreground/10" />
                  <DropdownMenuItem
                    onClick={handleSignOut}
                    className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive font-ui rounded-xl"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center h-9 px-3 sm:px-3.5 rounded-full text-sm font-ui font-medium text-muted-foreground transition-colors hover:text-foreground hover:bg-foreground/[0.07]"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="btn-gold inline-flex items-center h-9 px-4 rounded-full text-sm font-ui font-semibold"
              >
                Get Started
              </Link>
            </>
          )}

          {/* Mobile drawer trigger (renders its own hamburger button) */}
          <MobileDrawer />
        </div>
      </nav>
    </header>
  );
}

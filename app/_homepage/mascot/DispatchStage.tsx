import type { CSSProperties } from "react";
import { Check, Clapperboard, ChartLine, Lightbulb, Palette, PenLine, type LucideIcon } from "lucide-react";
import { MascotMark, MASCOT_W, MASCOT_H } from "./MascotMark";

/**
 * Hero visual: the mascot pulls incoming tasks off a queue (left) through its
 * left circuits and routes each one out of its right circuits to the AI agent
 * that fits it best (right).
 *
 * Pure presentational + server-renderable. The static poster renders it with
 * `phase="poster"`; the lazily-loaded animated version drives `cycle`/`phase`.
 *
 * Everything is laid out on a 600 × 480 design grid and sized in container
 * query units, so the whole scene scales like an image.
 */

export type Phase = "poster" | "queue" | "pull" | "think" | "route" | "deliver";

const W = 600;
const H = 480;
/** design-grid units → container-relative CSS length */
const u = (n: number) => `${((n / W) * 100).toFixed(4)}cqw`;
/** text that never drops below a readable size on small screens */
const text = (n: number, min = 9) => `max(${min}px, ${u(n)})`;

// ─── Content ─────────────────────────────────────────────────────────────────

type Agent = { name: string; Icon: LucideIcon; x: number; y: number; from: 0 | 1 | 2 };

// `from` = which right-hand circuit node the route leaves from (top/mid/low)
export const AGENTS: Agent[] = [
  { name: "Video Editor", Icon: Clapperboard, x: 434, y: 66, from: 0 },
  { name: "Analyst", Icon: ChartLine, x: 418, y: 153, from: 0 },
  { name: "Strategist", Icon: Lightbulb, x: 412, y: 240, from: 1 },
  { name: "Copywriter", Icon: PenLine, x: 418, y: 327, from: 2 },
  { name: "Designer", Icon: Palette, x: 434, y: 414, from: 2 },
];

export const TASKS: { label: string; agent: number }[] = [
  { label: "Edit my video", agent: 0 },
  { label: "Financial analysis", agent: 1 },
  { label: "Brainstorm business idea", agent: 2 },
  { label: "Write my landing page", agent: 3 },
  { label: "Design a logo", agent: 4 },
  { label: "Forecast Q3 revenue", agent: 1 },
  { label: "Cut a 30s product ad", agent: 0 },
  { label: "Name my startup", agent: 2 },
  { label: "Write a cold email sequence", agent: 3 },
];

export const taskAt = (n: number) => TASKS[((n % TASKS.length) + TASKS.length) % TASKS.length];

// ─── Geometry (design-grid coordinates) ──────────────────────────────────────

const M_W = 210; // mascot width on the grid
const M_S = M_W / MASCOT_W;
const M_X = (W - M_W) / 2;
const M_Y = H / 2 - (MASCOT_H * M_S) / 2;
const onMascot = (x: number, y: number) => ({ x: M_X + x * M_S, y: M_Y + y * M_S });

// circuit end-points of the mascot artwork
const HAND = onMascot(21, 141.5); // far-left node — where tasks are pulled in
const OUT = [onMascot(334, 79), onMascot(357, 146), onMascot(318, 206)]; // right nodes
const VISOR = onMascot(190, 118);

const CARD_W = 160;
const CHIP_RIGHT = 168; // right edge of the task queue
const QUEUE_Y = [HAND.y, HAND.y + 62, HAND.y + 114, HAND.y + 156]; // rank 0 (active) … 3 (hidden, next in)
const QUEUE_SCALE = [1, 0.94, 0.88, 0.82];
const QUEUE_OPACITY = [1, 0.5, 0.22, 0];

const route = (i: number) => {
  const s = OUT[AGENTS[i].from];
  const { x, y } = AGENTS[i];
  return `M${s.x.toFixed(1)} ${s.y.toFixed(1)} C${(s.x + 34).toFixed(1)} ${s.y.toFixed(1)} ${x - 38} ${y} ${x} ${y}`;
};

// ─── Stage ───────────────────────────────────────────────────────────────────

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export function DispatchStage({ cycle = 0, phase = "poster" }: { cycle?: number; phase?: Phase }) {
  const task = taskAt(cycle);
  const active = task.agent;
  const pulled = phase === "pull" || phase === "think" || phase === "route" || phase === "deliver";
  const beam = phase === "poster" || phase === "pull";
  const routed = phase === "poster" || phase === "route" || phase === "deliver";
  const delivered = phase === "poster" || phase === "deliver";
  const thinking = phase === "think" || phase === "route";

  return (
    <div
      className="relative w-full select-none font-ui"
      style={{ containerType: "inline-size", aspectRatio: `${W} / ${H}` } as CSSProperties}
      aria-hidden="true"
    >
      {/* Ambient glow behind the mascot */}
      <div
        className="absolute rounded-full bg-[#f0c040]/20 blur-3xl"
        style={{ left: u(M_X - 20), top: u(M_Y + 10), width: u(M_W + 40), height: u(M_W + 40) }}
      />

      {/* Wires, beams, comets */}
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <linearGradient id="dispatch-beam" x1="0" x2="1">
            <stop offset="0" stopColor="#f0c040" stopOpacity="0" />
            <stop offset="1" stopColor="#f0c040" />
          </linearGradient>
          <filter id="dispatch-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        {/* idle network to every agent */}
        {AGENTS.map((_, i) => (
          <path
            key={i}
            d={route(i)}
            fill="none"
            stroke="#ffffff"
            strokeOpacity={0.12}
            strokeWidth={1.2}
            strokeDasharray="3 5"
          />
        ))}

        {/* active route: lit line + travelling comet */}
        <path
          d={route(active)}
          fill="none"
          stroke="#f0c040"
          strokeWidth={1.6}
          style={{ opacity: routed ? 0.55 : 0, transition: "opacity 0.4s ease" }}
        />
        {phase !== "poster" && (
          <g style={{ opacity: phase === "route" ? 1 : 0, transition: "opacity 0.3s ease" }}>
            {[
              { w: 9, filter: "url(#dispatch-glow)" },
              { w: 3.5, filter: undefined },
            ].map(({ w, filter }) => (
              <path
                key={w}
                d={route(active)}
                pathLength={100}
                fill="none"
                stroke={w > 4 ? "#f0c040" : "#fff6d6"}
                strokeWidth={w}
                strokeLinecap="round"
                filter={filter}
                strokeDasharray="14 200"
                style={{
                  strokeDashoffset: phase === "route" || phase === "deliver" ? -100 : 14,
                  transition: phase === "route" ? `stroke-dashoffset 0.8s cubic-bezier(0.65, 0, 0.35, 1)` : "none",
                }}
              />
            ))}
          </g>
        )}

        {/* tractor beam: mascot's hand → active task */}
        <g style={{ opacity: beam ? 1 : 0, transition: "opacity 0.35s ease" }}>
          <line
            x1={CHIP_RIGHT + 2}
            y1={HAND.y}
            x2={HAND.x}
            y2={HAND.y}
            stroke="url(#dispatch-beam)"
            strokeWidth={10}
            filter="url(#dispatch-glow)"
          />
          <line x1={CHIP_RIGHT + 2} y1={HAND.y} x2={HAND.x} y2={HAND.y} stroke="url(#dispatch-beam)" strokeWidth={2} />
        </g>
      </svg>

      {/* Mascot */}
      <div
        className="absolute"
        style={{
          left: u(M_X),
          top: u(M_Y),
          width: u(M_W),
          transformOrigin: "50% 85%",
          transform:
            phase === "pull" ? "translateX(-1.2cqw) rotate(-3deg)" : phase === "route" ? "translateX(0.8cqw) rotate(2deg)" : "none",
          transition: `transform 0.6s ${EASE}`,
        }}
      >
        <MascotMark
          className="h-auto w-full drop-shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
          bodyFill="#f6f1e6"
          accentFill="#d4a017"
          accentStyle={{
            filter: thinking || beam ? "drop-shadow(0 0 6px #f0c040) brightness(1.25)" : "none",
            transition: "filter 0.4s ease",
          }}
        />
        {/* visor flash while it "thinks" */}
        <div
          className="absolute rounded-full bg-[#f0c040] blur-xl mix-blend-screen"
          style={{
            left: u((VISOR.x - M_X) - 34),
            top: u((VISOR.y - M_Y) - 12),
            width: u(68),
            height: u(24),
            opacity: phase === "think" ? 0.85 : 0,
            transition: "opacity 0.3s ease",
          }}
        />
      </div>

      {/* Task queue */}
      <div
        className="absolute whitespace-nowrap text-[#f0c040]/80 uppercase tracking-[0.22em]"
        style={{ right: u(W - CHIP_RIGHT), top: u(QUEUE_Y[0] - 54), fontSize: text(9.5, 8) }}
      >
        Incoming tasks
      </div>
      {[-1, 0, 1, 2, 3].map((rank) => {
        const n = cycle + rank;
        // in the poster the active task is still waiting at the hand
        const isPulled = rank < 0 || (rank === 0 && pulled);
        const y = QUEUE_Y[Math.max(0, rank)];
        return (
          <div
            key={n}
            className="absolute flex items-center whitespace-normal rounded-full border text-left leading-tight"
            style={{
              right: u(W - CHIP_RIGHT),
              top: u(y),
              maxWidth: u(CHIP_RIGHT - 6),
              gap: u(7),
              padding: `${u(7)} ${u(13)} ${u(7)} ${u(8)}`,
              fontSize: text(12.5),
              transformOrigin: "100% 50%",
              transform: isPulled
                ? `translate(${u(HAND.x - CHIP_RIGHT)}, -50%) scale(0.2)`
                : `translateY(-50%) scale(${QUEUE_SCALE[rank]})`,
              opacity: isPulled ? 0 : QUEUE_OPACITY[rank],
              transition: isPulled
                ? "transform 0.6s cubic-bezier(0.55, 0, 0.75, 0), opacity 0.6s ease-in"
                : `top 0.6s ${EASE}, transform 0.6s ${EASE}, opacity 0.6s ease`,
              borderColor: rank === 0 ? "rgba(240,192,64,0.55)" : "rgba(255,255,255,0.12)",
              background: rank === 0 ? "rgba(32,25,12,0.92)" : "rgba(255,255,255,0.04)",
              boxShadow: rank === 0 ? "0 10px 30px -12px rgba(240,192,64,0.55)" : "none",
              color: rank === 0 ? "#fff" : "rgba(255,255,255,0.75)",
            }}
          >
            <span
              className="grid shrink-0 place-items-center rounded-full bg-[#f0c040] text-black"
              style={{ width: u(18), height: u(18), minWidth: 12, minHeight: 12 }}
            >
              <span className="block rounded-full bg-black" style={{ width: u(5), height: u(5), minWidth: 3, minHeight: 3 }} />
            </span>
            {taskAt(n).label}
          </div>
        );
      })}

      {/* Agents */}
      {AGENTS.map(({ name, Icon, x, y }, i) => {
        const hit = delivered && i === active;
        return (
          <div
            key={name}
            className="absolute flex items-center rounded-2xl border"
            style={{
              left: u(x),
              top: u(y),
              width: u(CARD_W),
              gap: u(9),
              padding: `${u(8)} ${u(10)}`,
              transform: `translateY(-50%) scale(${hit ? 1.05 : 1})`,
              transformOrigin: "0% 50%",
              borderColor: hit ? "rgba(240,192,64,0.7)" : "rgba(255,255,255,0.1)",
              background: hit ? "rgba(240,192,64,0.12)" : "rgba(255,255,255,0.035)",
              boxShadow: hit ? "0 0 0 1px rgba(240,192,64,0.25), 0 14px 40px -10px rgba(240,192,64,0.55)" : "none",
              transition: `transform 0.45s ${EASE}, background 0.45s ease, border-color 0.45s ease, box-shadow 0.45s ease`,
            }}
          >
            <span
              className="grid shrink-0 place-items-center rounded-xl"
              style={{
                width: u(30),
                height: u(30),
                background: hit ? "linear-gradient(135deg,#f0c040,#b57e04)" : "rgba(255,255,255,0.07)",
                color: hit ? "#0a0806" : "#f0c040",
                transition: "background 0.45s ease, color 0.45s ease",
              }}
            >
              <Icon style={{ width: u(15), height: u(15) }} />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-medium text-white" style={{ fontSize: text(12, 8) }}>
                {name}
              </span>
              <span
                className="dispatch-status flex items-center whitespace-nowrap"
                style={{ fontSize: text(10, 8), gap: u(4), color: hit ? "#f0c040" : "rgba(255,255,255,0.4)" }}
              >
                {hit ? (
                  <>
                    <Check style={{ width: u(10), height: u(10) }} strokeWidth={3} /> Task received
                  </>
                ) : (
                  <>
                    <span className="rounded-full bg-emerald-400/70" style={{ width: u(5), height: u(5) }} /> AI agent · ready
                  </>
                )}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

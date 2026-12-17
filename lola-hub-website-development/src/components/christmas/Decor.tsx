import { useId } from "react";
import { cn } from "@/utils/cn";

/**
 * Enfeites de Natal minimalistas em SVG: árvores, presentes e luzinhas.
 * São desenhos próprios, em azul-gelo, branco, dourado e vermelho, usados
 * apenas como decoração (aria-hidden) e sem capturar cliques.
 */

export function ChristmasTree({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const bodyId = `tree-body-${uid}`;
  const starId = `tree-star-${uid}`;
  const glowId = `tree-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 120 184"
      aria-hidden="true"
      focusable="false"
      className={cn("h-auto w-auto", className)}
    >
      <defs>
        <linearGradient id={bodyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a5f3fc" />
          <stop offset="0.45" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id={starId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fef3c7" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
        <radialGradient id={glowId}>
          <stop offset="0" stopColor="#fde68a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="60" cy="24" r="36" fill={`url(#${glowId})`} />
      <rect x="54" y="150" width="12" height="26" rx="3" fill="#1e3a5f" />

      <path d="M60 36 L88 88 H32 Z" fill={`url(#${bodyId})`} fillOpacity="0.78" stroke="#a5f3fc" strokeOpacity="0.5" strokeWidth="1" />
      <path d="M60 64 L99 122 H21 Z" fill={`url(#${bodyId})`} fillOpacity="0.6" stroke="#a5f3fc" strokeOpacity="0.38" strokeWidth="1" />
      <path d="M60 92 L110 156 H10 Z" fill={`url(#${bodyId})`} fillOpacity="0.46" stroke="#a5f3fc" strokeOpacity="0.3" strokeWidth="1" />

      <g>
        <circle cx="60" cy="72" r="2" fill="#bae6fd" />
        <circle cx="48" cy="86" r="2.6" fill="#f8fafc" fillOpacity="0.9" />
        <circle cx="72" cy="94" r="2.2" fill="#fcd34d" fillOpacity="0.95" />
        <circle cx="42" cy="118" r="2.6" fill="#f87171" fillOpacity="0.9" />
        <circle cx="78" cy="116" r="2.4" fill="#f8fafc" fillOpacity="0.85" />
        <circle cx="56" cy="138" r="2.2" fill="#fcd34d" fillOpacity="0.9" />
        <circle cx="88" cy="144" r="2.2" fill="#bae6fd" fillOpacity="0.85" />
        <circle cx="34" cy="146" r="2" fill="#f8fafc" fillOpacity="0.7" />
      </g>

      <path
        d="M60 8 L63.6 17.2 L73.4 17.9 L65.8 24.2 L68.2 33.7 L60 28.6 L51.8 33.7 L54.2 24.2 L46.6 17.9 L56.4 17.2 Z"
        fill={`url(#${starId})`}
      />
      <ellipse cx="60" cy="176" rx="38" ry="5" fill="#a5f3fc" fillOpacity="0.08" />
    </svg>
  );
}

const GIFT_TONES = {
  blue: { body: ["#38bdf8", "#1d4ed8"], lid: ["#7dd3fc", "#2563eb"], ribbon: "#e0f2fe", glow: "#38bdf8" },
  gold: { body: ["#fbbf24", "#b45309"], lid: ["#fde68a", "#d97706"], ribbon: "#fffbeb", glow: "#fcd34d" },
  red: { body: ["#f87171", "#991b1b"], lid: ["#fca5a5", "#b91c1c"], ribbon: "#fde68a", glow: "#f87171" },
} as const;

type GiftTone = keyof typeof GIFT_TONES;

export function GiftBox({ className, tone = "blue" }: { className?: string; tone?: GiftTone }) {
  const uid = useId().replace(/:/g, "");
  const colors = GIFT_TONES[tone];
  const bodyId = `gift-body-${uid}`;
  const lidId = `gift-lid-${uid}`;

  return (
    <svg
      viewBox="0 0 120 124"
      aria-hidden="true"
      focusable="false"
      className={cn("h-auto w-auto", className)}
    >
      <defs>
        <linearGradient id={bodyId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={colors.body[0]} />
          <stop offset="1" stopColor={colors.body[1]} />
        </linearGradient>
        <linearGradient id={lidId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={colors.lid[0]} />
          <stop offset="1" stopColor={colors.lid[1]} />
        </linearGradient>
      </defs>

      <ellipse cx="60" cy="116" rx="46" ry="6" fill={colors.glow} fillOpacity="0.14" />
      <rect x="22" y="58" width="76" height="54" rx="9" fill={`url(#${bodyId})`} />
      <rect x="16" y="44" width="88" height="20" rx="6" fill={`url(#${lidId})`} />
      <rect x="55" y="44" width="10" height="68" fill={colors.ribbon} fillOpacity="0.92" />
      <rect x="16" y="50" width="88" height="7" fill={colors.ribbon} fillOpacity="0.55" />
      <path
        d="M60 44 C 44 44 36 34 40 26 C 48 22 58 30 60 40"
        fill="none"
        stroke={colors.ribbon}
        strokeWidth="5"
        strokeLinecap="round"
        strokeOpacity="0.9"
      />
      <path
        d="M60 44 C 76 44 84 34 80 26 C 72 22 62 30 60 40"
        fill="none"
        stroke={colors.ribbon}
        strokeWidth="5"
        strokeLinecap="round"
        strokeOpacity="0.9"
      />
      <circle cx="60" cy="40" r="5" fill={colors.ribbon} fillOpacity="0.95" />
      <circle cx="30" cy="38" r="2" fill="#ffffff" fillOpacity="0.7" />
      <circle cx="86" cy="32" r="1.6" fill={colors.ribbon} fillOpacity="0.8" />
      <circle cx="94" cy="70" r="1.8" fill="#ffffff" fillOpacity="0.55" />
    </svg>
  );
}

const BULB_COLORS = ["#a5f3fc", "#f8fafc", "#fcd34d", "#f87171", "#7dd3fc", "#fde68a"];

/** Fio de luzinhas pendurado na borda superior do menu. */
export function StringLights({ count = 14 }: { count?: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-7 -top-[6px] hidden justify-between sm:flex"
    >
      {Array.from({ length: count }, (_, index) => {
        const color = BULB_COLORS[index % BULB_COLORS.length];
        return (
          <span
            key={index}
            className="holiday-bulb"
            style={{
              background: color,
              boxShadow: `0 0 9px 1.5px ${color}`,
              animationDelay: `${(index % 5) * 0.42 + (index % 3) * 0.17}s`,
              marginTop: index % 2 === 0 ? 0 : 2,
            }}
          />
        );
      })}
    </div>
  );
}

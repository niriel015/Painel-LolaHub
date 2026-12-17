import { useId } from "react";
import { cn } from "@/utils/cn";

/** Símbolo do Lola Hub: um "L" luminoso dentro de uma órbita tecnológica. */
export function LogoMark({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gradientId = `lola-mark-${uid}`;

  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
      className={cn("h-9 w-9", className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#67e8f9" />
          <stop offset="0.5" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
      </defs>

      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="14"
        fill="#071120"
        stroke={`url(#${gradientId})`}
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      <circle
        cx="24"
        cy="24"
        r="19"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeOpacity="0.12"
        strokeWidth="6"
      />
      <circle
        cx="24"
        cy="24"
        r="14.5"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeOpacity="0.32"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      <path
        d="M17.5 14.5V30.5H31.5"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="33" cy="15.5" r="6.2" fill="none" stroke="#67e8f9" strokeOpacity="0.35" strokeWidth="1" />
      <circle cx="33" cy="15.5" r="3.2" fill="#67e8f9" />
      <path
        d="M11 19c0-5 3-8 8-8"
        fill="none"
        stroke="#7dd3fc"
        strokeOpacity="0.5"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Marca completa: símbolo + wordmark LOLA HUB. */
export function Logo({ className, markClassName }: { className?: string; markClassName?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={markClassName} />
      <span className="font-display text-[1.05rem] leading-none font-semibold tracking-[-0.02em] text-white">
        LOLA
        <span className="ml-1.5 bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
          HUB
        </span>
      </span>
    </span>
  );
}

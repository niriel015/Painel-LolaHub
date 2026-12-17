import { Snowflake, Sparkles } from "lucide-react";
import { ChristmasTree, GiftBox } from "@/components/christmas/Decor";
import { useChristmas } from "@/context/ChristmasContext";

/**
 * Banner da temporada: uma faixa de vidro com a saudação "Feliz Natal — Lola Hub".
 * Só é renderizado quando os efeitos de Natal estão ligados.
 */
export function ChristmasBanner() {
  const { enabled } = useChristmas();
  if (!enabled) return null;

  return (
    <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-24 sm:px-8 sm:pt-28 lg:pt-32">
      <div className="holiday-banner relative overflow-hidden rounded-[22px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(75%_150%_at_50%_0%,rgba(56,189,248,0.18),transparent_70%)]"
        />

        <ChristmasTree className="holiday-cycle pointer-events-none absolute bottom-0 left-4 hidden h-[72px] md:block" />
        <GiftBox
          className="pointer-events-none absolute -right-1 -bottom-2 hidden h-[68px] rotate-[-6deg] md:block"
          tone="blue"
        />
        <GiftBox
          className="pointer-events-none absolute right-16 -bottom-3 hidden h-[46px] rotate-[5deg] lg:block"
          tone="gold"
        />

        <div className="relative flex flex-col items-center gap-1.5 px-5 py-4 text-center md:px-28 lg:flex-row lg:justify-center lg:gap-4 lg:py-5">
          <p className="inline-flex items-center gap-2 font-display text-[1.05rem] leading-tight font-semibold tracking-[-0.01em] text-white sm:text-[1.2rem]">
            <Snowflake size={17} aria-hidden="true" className="flex-none text-cyan-200" />
            Feliz Natal — Lola Hub
            <Sparkles size={16} aria-hidden="true" className="flex-none text-amber-200" />
          </p>
          <span aria-hidden="true" className="hidden h-4 w-px bg-white/10 lg:block" />
          <span className="text-[12px] leading-relaxed text-slate-300/80">
            Que as suas festas sejam leves e os seus projetos, brilhantes.
          </span>
        </div>
      </div>
    </div>
  );
}

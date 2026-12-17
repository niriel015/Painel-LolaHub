import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import { StringLights, ChristmasTree, GiftBox } from "@/components/christmas/Decor";
import { Snowfall } from "@/components/christmas/Snowfall";
import { useChristmas } from "@/context/ChristmasContext";
import { prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/utils/cn";

/**
 * Tela de carregamento do Lola Hub. A barra é uma animação de progresso
 * (não mede rede): o App mantém a tela por um tempo mínimo e a remove com
 * uma transição suave quando fontes e página estão prontas.
 * No tema de Natal, ganha neve, luzinhas, árvores, presentes e uma saudação.
 */
export function LoadingScreen({ leaving }: { leaving: boolean }) {
  const [progress, setProgress] = useState(0);
  const { enabled: christmas } = useChristmas();

  useEffect(() => {
    if (prefersReducedMotion()) {
      setProgress(1);
      return;
    }

    let frame = 0;
    const startedAt = performance.now();
    const duration = 1350;

    const tick = (now: number) => {
      const linear = Math.min(1, (now - startedAt) / duration);
      setProgress(1 - Math.pow(1 - linear, 3));
      if (linear < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const percent = Math.round(progress * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-[#04070f] px-6 transition-all duration-700 ease-out",
        leaving && "pointer-events-none scale-[1.02] opacity-0 blur-md",
      )}
    >
      <span className="sr-only">Carregando o Lola Hub</span>

      {/* Neve do tema de Natal, atrás de todo o restante da tela. */}
      {christmas ? (
        <Snowfall className="absolute inset-0 z-0 h-full w-full" />
      ) : null}

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="loader-glow" />
        <div className="loader-grid" />
      </div>

      {christmas ? (
        <>
          <StringLights count={16} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <ChristmasTree className="holiday-cycle absolute bottom-3 left-4 hidden h-32 opacity-80 sm:block" />
            <GiftBox
              className="absolute right-4 bottom-3 hidden h-24 rotate-[4deg] opacity-90 sm:block"
              tone="blue"
            />
            <GiftBox
              className="absolute right-28 bottom-2 hidden h-16 rotate-[-5deg] opacity-85 lg:block"
              tone="red"
            />
          </div>
        </>
      ) : null}

      <div aria-hidden="true" className="relative z-10 flex flex-col items-center">
        <div className="relative flex h-32 w-32 items-center justify-center sm:h-36 sm:w-36">
          <span className="orbit orbit-1" />
          <span className="orbit orbit-2" />
          <span className="orbit orbit-3" />
          <span className="relative inline-flex">
            {christmas ? (
              <span className="holiday-logo-glow pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(circle,rgba(255,214,120,0.35),rgba(103,232,249,0.22)_45%,transparent_72%)] blur-[8px]" />
            ) : null}
            <LogoMark className="relative h-14 w-14 drop-shadow-[0_0_28px_rgba(56,189,248,0.55)] sm:h-16 sm:w-16" />
            {christmas ? (
              <Sparkles
                aria-hidden="true"
                className="absolute -top-1.5 -right-1.5 h-4 w-4 text-amber-200 motion-safe:animate-[holiday-twinkle_2.8s_ease-in-out_infinite]"
              />
            ) : null}
          </span>
        </div>

        <p className="mt-9 font-display text-[1.7rem] leading-none font-semibold tracking-[-0.03em] text-white sm:text-[2rem]">
          LOLA <span className="text-gradient">HUB</span>
        </p>
        <p className="mt-3 font-mono text-[9.5px] tracking-[0.3em] text-cyan-200/55 uppercase">
          Obrigado por usar o Lola Hub
        </p>

        <div className="mt-9 flex w-60 flex-col gap-2.5 sm:w-72">
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-300 to-blue-300 shadow-[0_0_16px_rgba(34,211,238,0.8)] transition-[width] duration-150 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-slate-400">
            <span>INICIALIZANDO</span>
            <span className="text-cyan-200/80 tabular-nums">
              {String(percent).padStart(3, "0")}%
            </span>
          </div>
        </div>

        {christmas ? (
          <p className="mt-6 font-mono text-[9.5px] tracking-[0.28em] text-amber-200/85 uppercase">
            Feliz Natal — Lola Hub
          </p>
        ) : null}
      </div>
    </div>
  );
}

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/utils/cn";

type FlakeKind = "snow" | "ice" | "gold" | "red";

type Flake = {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  sway: number;
  phase: number;
  alpha: number;
  twinkle: number;
  kind: FlakeKind;
};

const COLORS: Record<FlakeKind, string> = {
  snow: "228, 242, 255",
  ice: "147, 222, 255",
  gold: "255, 212, 128",
  red: "248, 130, 130",
};

/**
 * Neve caindo suavemente, com alguns brilhos em azul-gelo, dourado e vermelho.
 * Roda em um canvas próprio, atrás do conteúdo, para não interferir na leitura.
 * Com movimento reduzido, os flocos ficam parados; com a aba oculta, o loop pausa.
 */
export function Snowfall({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = prefersReducedMotion();
    let width = 1;
    let height = 1;
    let flakes: Flake[] = [];
    let frame = 0;
    let resizeFrame = 0;
    let last = 0;

    const random = (min: number, max: number) => min + Math.random() * (max - min);

    const createFlake = (initial: boolean): Flake => {
      const roll = Math.random();
      const kind: FlakeKind = roll < 0.78 ? "snow" : roll < 0.9 ? "ice" : roll < 0.96 ? "gold" : "red";
      const isSparkle = kind === "gold" || kind === "red";
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -14,
        r: isSparkle ? random(1.1, 2.1) : kind === "ice" ? random(0.9, 2.4) : random(0.8, 2.7),
        speed: random(14, 46) * (isSparkle ? 0.75 : 1),
        drift: random(-9, 9),
        sway: random(8, 26),
        phase: random(0, Math.PI * 2),
        alpha: random(0.35, 0.85) * (isSparkle ? 0.8 : 1),
        twinkle: random(0.6, 1.8),
        kind,
      };
    };

    const drawFlake = (flake: Flake, time: number) => {
      const twinkle = 0.72 + 0.28 * Math.sin(time * 0.001 * flake.twinkle + flake.phase);
      const alpha = flake.alpha * twinkle;
      const color = COLORS[flake.kind];

      if (flake.kind === "gold" || flake.kind === "red") {
        const size = flake.r * 2.6;
        ctx.strokeStyle = `rgba(${color}, ${alpha})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(flake.x - size, flake.y);
        ctx.lineTo(flake.x + size, flake.y);
        ctx.moveTo(flake.x, flake.y - size);
        ctx.lineTo(flake.x, flake.y + size);
        ctx.stroke();

        ctx.fillStyle = `rgba(${color}, ${alpha * 0.16})`;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r * 2.1, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      ctx.fillStyle = `rgba(${color}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    };

    const paint = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) drawFlake(flake, time);
    };

    const step = (time: number, delta: number) => {
      ctx.clearRect(0, 0, width, height);
      const seconds = Math.min(0.05, delta / 1000);

      for (const flake of flakes) {
        flake.y += flake.speed * seconds;
        flake.x += (flake.drift + Math.sin(time * 0.0006 + flake.phase) * flake.sway * 0.25) * seconds;

        if (flake.y > height + 16) {
          flake.y = -12;
          flake.x = Math.random() * width;
        }
        if (flake.x < -20) flake.x = width + 12;
        else if (flake.x > width + 20) flake.x = -12;

        drawFlake(flake, time);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width || window.innerWidth);
      height = Math.max(1, rect.height || window.innerHeight);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const density = Math.min(110, Math.max(34, Math.round((width * height) / 15000)));
      flakes = Array.from({ length: density }, () => createFlake(true));

      if (reduce) paint(performance.now());
    };

    const loop = (time: number) => {
      const delta = last === 0 ? 16.667 : time - last;
      last = time;
      if (!document.hidden) step(time, delta);
      frame = requestAnimationFrame(loop);
    };

    const onResize = () => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        resize();
      });
    };

    const onVisibility = () => {
      last = 0;
    };

    resize();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (!reduce) frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className ?? "fixed inset-0 h-full w-full")}
    />
  );
}

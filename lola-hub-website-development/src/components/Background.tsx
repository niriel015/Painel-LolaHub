import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

type Particle = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  depth: number;
  alpha: number;
  twinkle: number;
  phase: number;
  hue: string;
};

const HUES = ["125, 211, 252", "56, 189, 248", "96, 165, 250", "186, 230, 253"] as const;
const LINK_DISTANCE = 118;

/**
 * Cenário fixo do site: auroras azuis, grade técnica e um campo de partículas
 * em canvas. As partículas reagem de leve ao ponteiro, param quando a aba fica
 * oculta e respeitam a preferência por movimento reduzido (ficam estáticas).
 */
export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = prefersReducedMotion();
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let frame = 0;
    let resizeFrame = 0;
    let lastTime = 0;

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const random = (min: number, max: number) => min + Math.random() * (max - min);

    const createParticle = (spreadVertically: boolean): Particle => ({
      x: Math.random() * width,
      y: spreadVertically ? Math.random() * height : height + random(4, 40),
      r: random(0.6, 2),
      vx: random(-0.12, 0.12),
      vy: random(-0.34, -0.08),
      depth: random(0.3, 1),
      alpha: random(0.22, 0.7),
      twinkle: random(0.4, 1.4),
      phase: random(0, Math.PI * 2),
      hue: HUES[Math.floor(Math.random() * HUES.length)],
    });

    const draw = (time: number, delta: number) => {
      const step = Math.min(2.4, delta / 16.667);

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      const points: { x: number; y: number }[] = [];

      for (const particle of particles) {
        if (!reduce) {
          particle.x += (particle.vx + Math.sin(time * 0.00024 + particle.phase) * 0.07) * step;
          particle.y += particle.vy * step;

          if (particle.y < -24) {
            particle.y = height + 16;
            particle.x = Math.random() * width;
          }
          if (particle.x < -24) particle.x = width + 16;
          if (particle.x > width + 24) particle.x = -16;
        }

        const px = particle.x + pointer.x * 24 * particle.depth;
        const py = particle.y + pointer.y * 16 * particle.depth;
        const twinkle = 0.62 + 0.38 * Math.sin(time * 0.001 * particle.twinkle + particle.phase);
        const alpha = particle.alpha * twinkle;

        const halo = ctx.createRadialGradient(px, py, 0, px, py, particle.r * 5.5);
        halo.addColorStop(0, `rgba(${particle.hue}, ${alpha})`);
        halo.addColorStop(0.35, `rgba(${particle.hue}, ${alpha * 0.4})`);
        halo.addColorStop(1, `rgba(${particle.hue}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, particle.r * 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${particle.hue}, ${Math.min(1, alpha + 0.15)})`;
        ctx.beginPath();
        ctx.arc(px, py, particle.r, 0, Math.PI * 2);
        ctx.fill();

        points.push({ x: px, y: py });
      }

      ctx.lineWidth = 0.6;
      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const dx = points[i].x - points[j].x;
          const dy = points[i].y - points[j].y;
          const distance = Math.hypot(dx, dy);
          if (distance < LINK_DISTANCE) {
            const alpha = (1 - distance / LINK_DISTANCE) * 0.16;
            ctx.strokeStyle = `rgba(96, 165, 250, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(points[i].x, points[i].y);
            ctx.lineTo(points[j].x, points[j].y);
            ctx.stroke();
          }
        }
      }

      ctx.globalCompositeOperation = "source-over";
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.round(Math.min(72, Math.max(24, Math.sqrt(width * height) / 10)));
      particles = Array.from({ length: count }, () => createParticle(true));

      if (reduce) draw(performance.now(), 16.667);
    };

    const loop = (now: number) => {
      const delta = lastTime === 0 ? 16.667 : now - lastTime;
      lastTime = now;
      if (!document.hidden) draw(now, delta);
      frame = requestAnimationFrame(loop);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (width === 0 || height === 0) return;
      pointer.targetX = (event.clientX / width - 0.5) * 2;
      pointer.targetY = (event.clientY / height - 0.5) * 2;
    };

    const onResize = () => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        resize();
      });
    };

    const onVisibilityChange = () => {
      lastTime = 0;
    };

    resize();
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (!reduce) frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <div className="bg-scene" aria-hidden="true">
      <div className="blob blob-a" />
      <div className="blob blob-b" />
      <div className="blob blob-c" />
      <div className="bg-grid" />
      <canvas ref={canvasRef} className="bg-particles" />
      <div className="bg-vignette" />
    </div>
  );
}

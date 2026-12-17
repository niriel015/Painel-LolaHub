import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

type Options = {
  duration?: number;
  /** Quando falso, o valor fica em zero até a animação começar. */
  start?: boolean;
};

/** Anima um número de 0 até `target` com desaceleração suave. */
export function useCountUp(target: number, { duration = 1500, start = true }: Options = {}): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) {
      setValue(0);
      return;
    }

    if (prefersReducedMotion() || target === 0 || typeof requestAnimationFrame === "undefined") {
      setValue(target);
      return;
    }

    let frame = 0;
    let startTime = 0;

    const tick = (now: number) => {
      if (startTime === 0) startTime = now;
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, start]);

  return value;
}

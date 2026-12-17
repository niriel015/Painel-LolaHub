import { useEffect, useRef, useState, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const DEFAULT_OPTIONS: IntersectionObserverInit = {
  threshold: 0.35,
  rootMargin: "0px 0px -8% 0px",
};

/**
 * Informa quando o elemento entrou na viewport (uma única vez).
 * Com movimento reduzido, considera o elemento visível imediatamente.
 */
export function useInView<T extends Element>(
  options: IntersectionObserverInit = DEFAULT_OPTIONS,
): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  const { threshold, rootMargin } = options;

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
          }
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return [ref, inView];
}

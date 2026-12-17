import { useEffect } from "react";

let lockCount = 0;
let previousHtmlOverflow = "";
let previousBodyOverflow = "";
let previousBodyPadding = "";

/**
 * Trava a rolagem da página enquanto `active` for verdadeiro.
 * Usa contador para que loading screen, modal e menu não briguem entre si.
 */
export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;

    const html = document.documentElement;
    const body = document.body;

    if (lockCount === 0) {
      previousHtmlOverflow = html.style.overflow;
      previousBodyOverflow = body.style.overflow;
      previousBodyPadding = body.style.paddingRight;

      const scrollbarWidth = window.innerWidth - html.clientWidth;
      html.style.overflow = "hidden";
      body.style.overflow = "hidden";
      if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;
    }
    lockCount += 1;

    return () => {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) {
        html.style.overflow = previousHtmlOverflow;
        body.style.overflow = previousBodyOverflow;
        body.style.paddingRight = previousBodyPadding;
      }
    };
  }, [active]);
}

import { useCountUp } from "@/hooks/useCountUp";
import { useInView } from "@/hooks/useInView";
import { formatNumberBR } from "@/lib/format";
import { cn } from "@/utils/cn";

type AnimatedNumberProps = {
  value: number;
  decimals?: number;
  duration?: number;
  /** Preenche com zeros à esquerda (ex.: 6 -> "06"). */
  padStart?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
};

/** Contador que só começa quando o número aparece na tela. */
export function AnimatedNumber({
  value,
  decimals = 0,
  duration = 1500,
  padStart,
  prefix = "",
  suffix = "",
  className,
}: AnimatedNumberProps) {
  const [ref, inView] = useInView<HTMLSpanElement>();
  const current = useCountUp(value, { duration, start: inView });

  let text = formatNumberBR(current, decimals);
  if (padStart && decimals === 0) text = text.padStart(padStart, "0");

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
}

import type { ReactNode } from "react";
import { Reveal } from "@/components/Reveal";
import { cn } from "@/utils/cn";

type SectionHeadingProps = {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  as?: "h1" | "h2" | "h3";
  align?: "left" | "center" | "between";
  className?: string;
  id?: string;
};

/** Cabeçalho padrão das seções: sobrancelha, título, texto de apoio e ação opcional. */
export function SectionHeading({
  eyebrow,
  title,
  lead,
  action,
  as: Heading = "h1",
  align = "left",
  className,
  id,
}: SectionHeadingProps) {
  const centered = align === "center";
  const split = align === "between";

  return (
    <Reveal
      className={cn(
        "flex flex-col gap-5",
        split && "md:flex-row md:items-end md:justify-between md:gap-8",
        centered && "items-center text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", centered && "flex flex-col items-center")}>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <Heading
          id={id}
          className="mt-4 font-display text-[2rem] leading-[1.06] font-semibold tracking-[-0.028em] text-white sm:text-[2.5rem] lg:text-[2.9rem]"
        >
          {title}
        </Heading>
        {lead ? (
          <p className="mt-4 text-[14.5px] leading-relaxed text-slate-300/80 sm:text-[15.5px]">
            {lead}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </Reveal>
  );
}

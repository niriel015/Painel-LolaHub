import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type StatePanelProps = {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
};

/** Painel centralizado para estados de página: link inválido, acesso negado etc. */
export function StatePanel({ icon: Icon, title, description, children }: StatePanelProps) {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36 lg:pt-40">
      <div className="panel relative mx-auto flex max-w-xl flex-col items-center overflow-hidden px-6 py-12 text-center sm:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-56 w-72 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(56,189,248,0.16),transparent_75%)]"
        />
        <span className="icon-tile relative h-12 w-12">
          <Icon size={21} aria-hidden="true" />
        </span>
        <h1 className="relative mt-5 font-display text-[1.6rem] leading-tight font-semibold tracking-[-0.025em] text-white">
          {title}
        </h1>
        {description ? (
          <p className="relative mt-2.5 max-w-md text-[13.5px] leading-relaxed text-slate-300/80">
            {description}
          </p>
        ) : null}
        {children ? (
          <div className="relative mt-6 flex flex-col items-center gap-3 sm:flex-row">{children}</div>
        ) : null}
      </div>
    </div>
  );
}

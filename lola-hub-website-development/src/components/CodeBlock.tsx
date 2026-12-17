import { useMemo } from "react";
import { CopyButton } from "@/components/CopyButton";
import { tokenizeLua, type Token } from "@/lib/highlightLua";
import { cn } from "@/utils/cn";

type CodeBlockProps = {
  code: string;
  /** Nome exibido na barra superior do bloco. */
  filename: string;
  className?: string;
  /** Altura máxima da área rolável. */
  maxHeightClass?: string;
  copyLabel?: string;
};

/**
 * Exibe o código como texto com realce de sintaxe, números de linha e
 * rolagem horizontal própria. O conteúdo nunca é interpretado pelo navegador.
 */
export function CodeBlock({
  code,
  filename,
  className,
  maxHeightClass = "max-h-[340px]",
  copyLabel = "Copiar script",
}: CodeBlockProps) {
  const lines = useMemo(() => tokenizeLua(code), [code]);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-cyan-300/10 bg-[#03080f]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] bg-white/[0.02] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex shrink-0 gap-1.5" aria-hidden="true">
            <i className="block h-2 w-2 rounded-full bg-cyan-300/45" />
            <i className="block h-2 w-2 rounded-full bg-sky-400/35" />
            <i className="block h-2 w-2 rounded-full bg-blue-500/35" />
          </span>
          <span className="truncate font-mono text-[11px] text-slate-300/80">{filename}</span>
          <span className="hidden font-mono text-[10px] tracking-[0.18em] text-cyan-200/40 uppercase sm:inline">
            Lua
          </span>
        </div>
        <CopyButton code={code} label={copyLabel} variant="chip" />
      </div>

      <div
        className={cn("overflow-auto overscroll-contain", maxHeightClass)}
        tabIndex={0}
        role="region"
        aria-label={`Código do arquivo ${filename}`}
      >
        <pre className="min-w-max px-4 py-4 font-mono text-[12px] leading-[1.75] sm:text-[12.5px]">
          <code>
            {lines.map((tokens, index) => (
              <span key={index} className="code-line">
                <span className="code-ln" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="code-text">
                  {tokens.length === 0 ? (
                    <span className="tok-plain"> </span>
                  ) : (
                    tokens.map((token: Token, tokenIndex) => (
                      <span key={tokenIndex} className={`tok-${token.type}`}>
                        {token.value}
                      </span>
                    ))
                  )}
                </span>
              </span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

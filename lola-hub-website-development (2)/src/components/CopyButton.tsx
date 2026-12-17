import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useToast } from "@/components/Toast";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/utils/cn";

type CopyButtonProps = {
  code: string;
  label: string;
  copiedLabel?: string;
  variant?: "primary" | "soft" | "chip";
  size?: "md" | "sm";
  className?: string;
};

const VARIANT_CLASS = {
  primary: "btn-primary",
  soft: "btn-soft",
  chip: "btn-chip",
} as const;

/**
 * Copia o código informado e confirma com dois retornos visuais:
 * o estado do próprio botão e uma notificação (toast).
 * Nenhum código é executado: apenas texto vai para a área de transferência.
 */
export function CopyButton({
  code,
  label,
  copiedLabel = "Copiado!",
  variant = "soft",
  size = "md",
  className,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number | null>(null);
  const { notify } = useToast();

  useEffect(
    () => () => {
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    },
    [],
  );

  async function handleCopy() {
    const ok = await copyText(code);

    if (!ok) {
      notify(
        "Não foi possível copiar automaticamente. Selecione o código e copie manualmente.",
        "error",
      );
      return;
    }

    setCopied(true);
    notify("Script copiado para a área de transferência.", "success");

    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopied(false), 2200);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(VARIANT_CLASS[variant], size === "sm" && "btn-sm", className)}
    >
      {copied ? (
        <Check size={15} strokeWidth={2.4} aria-hidden="true" />
      ) : (
        <Copy size={15} strokeWidth={2.1} aria-hidden="true" />
      )}
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}

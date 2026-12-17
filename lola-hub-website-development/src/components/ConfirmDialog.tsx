import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useScrollLock } from "@/hooks/useScrollLock";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

type ConfirmDialogProps = {
  title: string;
  description: string;
  confirmLabel: string;
  busyLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * Diálogo de confirmação para ações destrutivas (excluir projeto).
 * Abre com o foco em "Cancelar", fecha com Esc e prende o Tab dentro da caixa.
 */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  busyLabel = "Excluindo…",
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  useScrollLock(true);

  useEffect(() => {
    cancelRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        event.stopPropagation();
        onCancel();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [busy, onCancel]);

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") return;
    const panel = panelRef.current;
    if (!panel) return;

    const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (element) => element.offsetParent !== null,
    );
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === first) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center p-4 sm:items-center sm:p-6">
      <div
        aria-hidden="true"
        onMouseDown={() => {
          if (!busy) onCancel();
        }}
        className="absolute inset-0 bg-[#02060d]/80 backdrop-blur-md motion-safe:animate-[fade-in_0.25s_ease-out_both]"
      />

      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="panel relative w-full max-w-md rounded-[24px] p-6 outline-none motion-safe:animate-[modal-in_0.35s_ease-out_both] sm:p-7"
      >
        <span className="icon-tile h-11 w-11 border-red-300/20 bg-red-500/10 text-red-200">
          <AlertTriangle size={20} aria-hidden="true" />
        </span>

        <h2
          id="confirm-dialog-title"
          className="mt-4 font-display text-[1.35rem] leading-tight font-semibold tracking-[-0.02em] text-white"
        >
          {title}
        </h2>
        <p
          id="confirm-dialog-description"
          className="mt-2.5 text-[13.5px] leading-relaxed text-slate-300/80"
        >
          {description}
        </p>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="btn-ghost btn-sm"
          >
            Cancelar
          </button>
          <button type="button" onClick={onConfirm} disabled={busy} className="btn-danger">
            {busy ? (
              <>
                <Loader2 size={15} aria-hidden="true" className="animate-spin" />
                {busyLabel}
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

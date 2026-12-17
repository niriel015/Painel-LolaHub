import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/utils/cn";

type ToastKind = "success" | "error" | "info";

type ToastItem = {
  id: number;
  kind: ToastKind;
  message: string;
  leaving: boolean;
};

type ToastContextValue = {
  notify: (message: string, kind?: ToastKind) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast deve ser usado dentro de ToastProvider.");
  return context;
}

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
} as const;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(0);
  const timers = useRef<Set<number>>(new Set());

  useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      activeTimers.forEach((timer) => window.clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  const dismiss = useCallback((id: number) => {
    setItems((previous) =>
      previous.map((item) => (item.id === id ? { ...item, leaving: true } : item)),
    );
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      setItems((previous) => previous.filter((item) => item.id !== id));
    }, 260);
    timers.current.add(timer);
  }, []);

  const notify = useCallback(
    (message: string, kind: ToastKind = "success") => {
      const id = nextId.current + 1;
      nextId.current = id;
      setItems((previous) => [...previous.slice(-2), { id, kind, message, leaving: false }]);
      const timer = window.setTimeout(() => {
        timers.current.delete(timer);
        dismiss(id);
      }, 3200);
      timers.current.add(timer);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-5 z-[150] flex flex-col items-center gap-2 px-5 sm:items-end sm:px-6"
        aria-live="polite"
      >
        {items.map((item) => {
          const Icon = ICONS[item.kind];
          return (
            <div
              key={item.id}
              role="status"
              className={cn(
                "glass pointer-events-auto flex max-w-sm items-start gap-2.5 rounded-2xl px-4 py-3 text-[13px] leading-snug text-slate-100 shadow-[0_24px_60px_-24px_rgba(2,8,20,0.95)] transition-all duration-200 motion-safe:animate-[toast-in_0.3s_ease-out_backwards]",
                item.leaving ? "translate-y-2 opacity-0" : "opacity-100",
              )}
            >
              <Icon
                size={16}
                aria-hidden="true"
                className={cn(
                  "mt-0.5 shrink-0",
                  item.kind === "success"
                    ? "text-cyan-300"
                    : item.kind === "error"
                      ? "text-amber-300"
                      : "text-sky-300",
                )}
              />
              <span>{item.message}</span>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

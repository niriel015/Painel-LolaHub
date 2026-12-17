import {
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Database,
  Eye,
  EyeOff,
  Info,
  type LucideIcon,
} from "lucide-react";
import type { AuthMode } from "@/services/types";
import { cn } from "@/utils/cn";

/* --------------------------------------------------------------------------
   Controles de formulário das novas páginas de conta.
   São componentes novos: nenhum estilo das páginas existentes foi alterado.
-------------------------------------------------------------------------- */

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Field({ id, label, error, hint, children, className }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-[12.5px] font-semibold tracking-wide text-slate-200">
        {label}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-erro`}
          role="alert"
          className="flex items-start gap-1.5 text-[12px] leading-relaxed text-red-200/90"
        >
          <AlertCircle size={13} aria-hidden="true" className="mt-0.5 flex-none" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-dica`} className="text-[12px] leading-relaxed text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  icon?: LucideIcon;
  invalid?: boolean;
};

export function TextInput({ id, icon: Icon, invalid, className, ...props }: InputProps) {
  return (
    <div className="relative">
      {Icon ? (
        <Icon
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
        />
      ) : null}
      <input
        id={id}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={invalid ? `${id}-erro` : undefined}
        className={cn("input", Icon && "pl-11", className)}
        {...props}
      />
    </div>
  );
}

export function PasswordInput({ id, icon: Icon, invalid, className, ...props }: InputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      {Icon ? (
        <Icon
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
        />
      ) : null}
      <input
        id={id}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={invalid ? `${id}-erro` : undefined}
        className={cn("input pr-12", Icon && "pl-11", className)}
        {...props}
        type={visible ? "text" : "password"}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
        aria-pressed={visible}
        className="absolute top-1/2 right-3 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors duration-300 hover:bg-white/[0.06] hover:text-white"
      >
        {visible ? (
          <EyeOff size={16} aria-hidden="true" />
        ) : (
          <Eye size={16} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

type TextAreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & {
  id: string;
  invalid?: boolean;
};

export function TextArea({ id, invalid, className, ...props }: TextAreaProps) {
  return (
    <textarea
      id={id}
      aria-invalid={invalid ? true : undefined}
      aria-describedby={invalid ? `${id}-erro` : undefined}
      className={cn("textarea", className)}
      {...props}
    />
  );
}

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> & {
  id: string;
  invalid?: boolean;
  children: ReactNode;
};

export function Select({ id, invalid, className, children, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select
        id={id}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={invalid ? `${id}-erro` : undefined}
        className={cn("select", className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-slate-400"
      />
    </div>
  );
}

/* ------------------------------------------------------------- avisos */

const ALERT_TONES = {
  error: "border-red-400/25 bg-red-500/[0.08] text-red-100",
  success: "border-cyan-300/25 bg-cyan-400/[0.08] text-cyan-50",
  info: "border-white/[0.08] bg-white/[0.03] text-slate-200",
} as const;

const ALERT_ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
} as const;

export function FormAlert({
  tone = "error",
  children,
}: {
  tone?: keyof typeof ALERT_TONES;
  children: ReactNode;
}) {
  const Icon = ALERT_ICONS[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-[13px] leading-relaxed",
        ALERT_TONES[tone],
      )}
    >
      <Icon
        size={16}
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex-none",
          tone === "success" ? "text-cyan-300" : tone === "info" ? "text-cyan-300/80" : "",
        )}
      />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Explica onde os dados desta versão estão sendo salvos. */
export function ModeNote({ mode, className }: { mode: AuthMode; className?: string }) {
  return (
    <p
      className={cn(
        "mx-auto mt-5 flex max-w-md items-start justify-center gap-2 text-center text-[11.5px] leading-relaxed text-slate-400",
        className,
      )}
    >
      {mode === "supabase" ? (
        <>
          <Database size={13} aria-hidden="true" className="mt-0.5 flex-none text-cyan-300/80" />
          Conta protegida pelo Supabase Auth, com senha criptografada no servidor.
        </>
      ) : (
        <>
          <Info size={13} aria-hidden="true" className="mt-0.5 flex-none text-cyan-300/80" />
          Prévia em modo local: contas e projetos ficam salvos somente neste navegador, com senha em
          hash. Para o modo de produção, conecte o Supabase (instruções no README).
        </>
      )}
    </p>
  );
}

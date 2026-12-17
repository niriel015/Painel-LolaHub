import { useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowRight,
  AtSign,
  CheckCircle2,
  KeyRound,
  Loader2,
  LockKeyhole,
  LogIn,
  Mail,
  ShieldCheck,
  UserPlus,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import {
  Field,
  FormAlert,
  ModeNote,
  PasswordInput,
  TextInput,
} from "@/components/FormControls";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/context/AuthContext";
import { routeHref, safeNextRoute, type NavigateFn } from "@/lib/navigation";
import {
  validateEmail,
  validatePassword,
  validateUsername,
} from "@/lib/validation";

/**
 * Páginas de conta (login, cadastro, recuperação e redefinição de senha).
 * Autenticação real: Supabase Auth quando configurado; modo local (IndexedDB
 * com senha em hash PBKDF2) na prévia sem backend. A interface avisa a diferença.
 */

type AuthFrameProps = {
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  children: ReactNode;
};

function AuthFrame({ eyebrow, title, lead, children }: AuthFrameProps) {
  const { mode } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36 lg:pt-40">
      <SectionHeading eyebrow={eyebrow} title={title} lead={lead} align="center" />

      <Reveal className="mt-9">
        <div className="panel relative mx-auto w-full max-w-lg overflow-hidden p-6 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.16),transparent_70%)]"
          />
          <div className="relative">{children}</div>
        </div>
        <ModeNote mode={mode} />
      </Reveal>
    </div>
  );
}

function CardHead({
  icon: Icon,
  title,
  hint,
}: {
  icon: LucideIcon;
  title: string;
  hint: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="icon-tile h-10 w-10">
        <Icon size={18} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="font-display text-[1.12rem] leading-tight font-semibold text-white">{title}</p>
        <p className="mt-0.5 text-[12px] text-slate-400">{hint}</p>
      </div>
    </div>
  );
}

function BelowLink({ text, label, to }: { text: string; label: string; to: string }) {
  return (
    <p className="mt-5 text-center text-[12.5px] text-slate-400">
      {text}{" "}
      <a
        href={to}
        className="font-medium text-cyan-200 underline-offset-4 transition-colors duration-300 hover:text-white hover:underline"
      >
        {label}
      </a>
    </p>
  );
}

const LINK_CLASS =
  "text-[12.5px] font-medium text-cyan-200 underline-offset-4 transition-colors duration-300 hover:text-white hover:underline";

/* ================================================================ LOGIN */

export function LoginPage({ onNavigate, next }: { onNavigate: NavigateFn; next?: string }) {
  const { signIn } = useAuth();
  const { notify } = useToast();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{
    identifier?: string;
    password?: string;
    form?: string;
  }>({});
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const nextErrors: { identifier?: string; password?: string } = {};
    if (!identifier.trim()) nextErrors.identifier = "Informe seu e-mail ou nome de usuário.";
    if (!password) nextErrors.password = "Informe sua senha.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      const signedIn = await signIn(identifier, password, remember);
      notify(`Bem-vindo(a), ${signedIn.displayName}!`, "success");
      const target = safeNextRoute(next);
      if (target) onNavigate(target.name, target.params);
      else onNavigate("painel");
    } catch (cause) {
      setErrors({
        form: cause instanceof Error ? cause.message : "Não foi possível entrar. Tente novamente.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="Acesso à conta"
      title={
        <>
          Entre no <span className="text-gradient">Lola Hub</span>
        </>
      }
      lead="Acesse o seu painel para publicar projetos e gerenciar o que você já compartilhou."
    >
      <CardHead icon={LogIn} title="Entrar na conta" hint="Use seu e-mail ou nome de usuário." />

      <form noValidate onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        {errors.form ? <FormAlert>{errors.form}</FormAlert> : null}

        <Field id="entrar-identificador" label="E-mail ou nome de usuário" error={errors.identifier}>
          <TextInput
            id="entrar-identificador"
            name="identifier"
            icon={UserRound}
            type="text"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="voce@exemplo.com ou seu_usuario"
            value={identifier}
            onChange={(event) => {
              setIdentifier(event.target.value);
              setErrors((previous) => ({
                ...previous,
                identifier: undefined,
                form: undefined,
              }));
            }}
            invalid={Boolean(errors.identifier)}
            disabled={busy}
          />
        </Field>

        <Field id="entrar-senha" label="Senha" error={errors.password}>
          <PasswordInput
            id="entrar-senha"
            name="password"
            icon={LockKeyhole}
            autoComplete="current-password"
            placeholder="Sua senha"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setErrors((previous) => ({ ...previous, password: undefined, form: undefined }));
            }}
            invalid={Boolean(errors.password)}
            disabled={busy}
          />
        </Field>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="entrar-lembrar"
            className="inline-flex cursor-pointer items-center gap-2.5 text-[12.5px] text-slate-300"
          >
            <input
              id="entrar-lembrar"
              name="remember"
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              disabled={busy}
              className="h-4 w-4 accent-cyan-400"
            />
            Permanecer conectado
          </label>
          <a href={routeHref("recuperar-senha")} className={LINK_CLASS}>
            Esqueceu a senha?
          </a>
        </div>

        <button type="submit" disabled={busy} className="btn-primary mt-1 w-full">
          {busy ? (
            <>
              <Loader2 size={15} aria-hidden="true" className="animate-spin" />
              Entrando…
            </>
          ) : (
            <>
              Entrar
              <ArrowRight size={15} strokeWidth={2.3} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <BelowLink text="Ainda não tem conta?" label="Criar conta" to={routeHref("cadastro")} />
    </AuthFrame>
  );
}

/* ================================================================ CADASTRO */

type SignupErrors = {
  username?: string;
  email?: string;
  password?: string;
  confirm?: string;
  form?: string;
};

export function SignupPage({ onNavigate }: { onNavigate: NavigateFn }) {
  const { signUp } = useAuth();
  const { notify } = useToast();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<SignupErrors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ email: string } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const nextErrors: SignupErrors = {};
    const usernameError = validateUsername(username);
    if (usernameError) nextErrors.username = usernameError;
    const emailError = validateEmail(email);
    if (emailError) nextErrors.email = emailError;
    const passwordError = validatePassword(password);
    if (passwordError) nextErrors.password = passwordError;
    if (!confirm) nextErrors.confirm = "Confirme a sua senha.";
    else if (confirm !== password) nextErrors.confirm = "As senhas não coincidem.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      const result = await signUp({ username, email, password });
      if (result.needsEmailConfirmation || !result.user) {
        setDone({ email: email.trim().toLowerCase() });
        notify("Cadastro concluído. Confirme o seu e-mail para ativar a conta.", "success");
      } else {
        notify("Cadastro concluído. Bem-vindo(a) ao Lola Hub!", "success");
        onNavigate("painel");
      }
    } catch (cause) {
      setErrors({
        form:
          cause instanceof Error
            ? cause.message
            : "Não foi possível criar a conta. Tente novamente.",
      });
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <AuthFrame
        eyebrow="Cadastro"
        title={
          <>
            Cadastro <span className="text-gradient">concluído</span>
          </>
        }
        lead="Sua conta foi criada. Falta só confirmar o e-mail para ativar o acesso."
      >
        <div className="flex flex-col items-center text-center">
          <span className="icon-tile h-12 w-12">
            <Mail size={21} aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-[1.3rem] leading-tight font-semibold text-white">
            Confirme o seu e-mail
          </h2>
          <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-slate-300/80">
            Enviamos um link de confirmação para{" "}
            <span className="font-semibold text-white">{done.email}</span>. Abra a mensagem,
            confirme a conta e depois entre.
          </p>
          <button
            type="button"
            className="btn-primary mt-6 w-full"
            onClick={() => onNavigate("entrar")}
          >
            Já confirmei — entrar
            <ArrowRight size={15} strokeWidth={2.3} aria-hidden="true" />
          </button>
        </div>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      eyebrow="Cadastro"
      title={
        <>
          Crie a sua <span className="text-gradient">conta</span>
        </>
      }
      lead="Leva menos de um minuto. Com a conta, você publica projetos e gerencia o que já compartilhou."
    >
      <CardHead
        icon={UserPlus}
        title="Criar conta"
        hint="Navegar pelo hub continua livre, sem cadastro."
      />

      <form noValidate onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        {errors.form ? <FormAlert>{errors.form}</FormAlert> : null}

        <Field
          id="cadastro-usuario"
          label="Nome de usuário"
          error={errors.username}
          hint="De 3 a 20 caracteres: letras, números, ponto, hífen ou sublinhado."
        >
          <TextInput
            id="cadastro-usuario"
            name="username"
            icon={AtSign}
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="seu_usuario"
            value={username}
            onChange={(event) => {
              setUsername(event.target.value);
              setErrors((previous) => ({ ...previous, username: undefined, form: undefined }));
            }}
            invalid={Boolean(errors.username)}
            disabled={busy}
          />
        </Field>

        <Field id="cadastro-email" label="E-mail" error={errors.email}>
          <TextInput
            id="cadastro-email"
            name="email"
            icon={Mail}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="voce@exemplo.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors((previous) => ({ ...previous, email: undefined, form: undefined }));
            }}
            invalid={Boolean(errors.email)}
            disabled={busy}
          />
        </Field>

        <Field
          id="cadastro-senha"
          label="Senha"
          error={errors.password}
          hint="Mínimo de 8 caracteres, com pelo menos uma letra e um número."
        >
          <PasswordInput
            id="cadastro-senha"
            name="new-password"
            icon={LockKeyhole}
            autoComplete="new-password"
            placeholder="Crie uma senha"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setErrors((previous) => ({ ...previous, password: undefined, form: undefined }));
            }}
            invalid={Boolean(errors.password)}
            disabled={busy}
          />
        </Field>

        <Field id="cadastro-confirmar" label="Confirmar senha" error={errors.confirm}>
          <PasswordInput
            id="cadastro-confirmar"
            name="confirm-password"
            icon={LockKeyhole}
            autoComplete="new-password"
            placeholder="Repita a senha"
            value={confirm}
            onChange={(event) => {
              setConfirm(event.target.value);
              setErrors((previous) => ({ ...previous, confirm: undefined, form: undefined }));
            }}
            invalid={Boolean(errors.confirm)}
            disabled={busy}
          />
        </Field>

        <button type="submit" disabled={busy} className="btn-primary mt-1 w-full">
          {busy ? (
            <>
              <Loader2 size={15} aria-hidden="true" className="animate-spin" />
              Criando conta…
            </>
          ) : (
            <>
              <UserPlus size={15} aria-hidden="true" />
              Criar conta
            </>
          )}
        </button>
      </form>

      <BelowLink text="Já tem uma conta?" label="Entrar" to={routeHref("entrar")} />
    </AuthFrame>
  );
}

/* ================================================================ RECUPERAR SENHA */

type RecoveryErrors = {
  identifier?: string;
  password?: string;
  confirm?: string;
  form?: string;
};

export function ForgotPasswordPage({ onNavigate }: { onNavigate: NavigateFn }) {
  const { mode, requestPasswordReset, resetPasswordLocal } = useAuth();
  const { notify } = useToast();

  const [step, setStep] = useState<"request" | "reset" | "done">("request");
  const [identifier, setIdentifier] = useState("");
  const [hint, setHint] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<RecoveryErrors>({});
  const [busy, setBusy] = useState(false);

  async function handleRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!identifier.trim()) {
      setErrors({ identifier: "Informe seu e-mail ou nome de usuário." });
      return;
    }

    setErrors({});
    setBusy(true);
    try {
      const result = await requestPasswordReset(identifier);
      if (mode === "local") {
        setHint(result.hint ?? "");
        setNewPassword("");
        setConfirm("");
        setStep("reset");
      } else {
        setStep("done");
      }
    } catch (cause) {
      setErrors({
        form:
          cause instanceof Error
            ? cause.message
            : "Não foi possível recuperar a senha. Tente novamente.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const nextErrors: RecoveryErrors = {};
    const passwordError = validatePassword(newPassword);
    if (passwordError) nextErrors.password = passwordError;
    if (!confirm) nextErrors.confirm = "Confirme a nova senha.";
    else if (confirm !== newPassword) nextErrors.confirm = "As senhas não coincidem.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      await resetPasswordLocal(identifier, newPassword);
      notify("Senha redefinida. Entre com a nova senha.", "success");
      setStep("done");
    } catch (cause) {
      setErrors({
        form:
          cause instanceof Error
            ? cause.message
            : "Não foi possível redefinir a senha. Tente novamente.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="Recuperação de senha"
      title={
        <>
          Recupere o <span className="text-gradient">acesso</span>
        </>
      }
      lead={
        mode === "supabase"
          ? "Informe o e-mail ou o nome de usuário. Enviaremos um link para você criar uma nova senha."
          : "Informe o e-mail ou o nome de usuário. Nesta prévia local, a nova senha é definida na próxima etapa."
      }
    >
      {step === "request" ? (
        <>
          <CardHead
            icon={KeyRound}
            title="Recuperar acesso"
            hint="Informe o e-mail ou o nome de usuário da conta."
          />

          <form noValidate onSubmit={handleRequest} className="mt-6 flex flex-col gap-4">
            {errors.form ? <FormAlert>{errors.form}</FormAlert> : null}

            <Field
              id="recuperar-identificador"
              label="E-mail ou nome de usuário"
              error={errors.identifier}
            >
              <TextInput
                id="recuperar-identificador"
                name="identifier"
                icon={UserRound}
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="voce@exemplo.com ou seu_usuario"
                value={identifier}
                onChange={(event) => {
                  setIdentifier(event.target.value);
                  setErrors((previous) => ({
                    ...previous,
                    identifier: undefined,
                    form: undefined,
                  }));
                }}
                invalid={Boolean(errors.identifier)}
                disabled={busy}
              />
            </Field>

            <button type="submit" disabled={busy} className="btn-primary mt-1 w-full">
              {busy ? (
                <>
                  <Loader2 size={15} aria-hidden="true" className="animate-spin" />
                  Enviando…
                </>
              ) : (
                <>
                  Continuar
                  <ArrowRight size={15} strokeWidth={2.3} aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <BelowLink text="Lembrou a senha?" label="Voltar para o login" to={routeHref("entrar")} />
        </>
      ) : null}

      {step === "reset" ? (
        <div className="flex flex-col gap-4">
          <CardHead icon={KeyRound} title="Definir nova senha" hint={`Conta encontrada: ${hint}`} />

          <FormAlert tone="info">
            Nesta prévia não há servidor de e-mail, então a redefinição é feita aqui mesmo, neste
            navegador. Em produção (com o Supabase conectado), o link chega por e-mail.
          </FormAlert>

          <form noValidate onSubmit={handleReset} className="flex flex-col gap-4">
            {errors.form ? <FormAlert>{errors.form}</FormAlert> : null}

            <Field
              id="recuperar-senha"
              label="Nova senha"
              error={errors.password}
              hint="Mínimo de 8 caracteres, com pelo menos uma letra e um número."
            >
              <PasswordInput
                id="recuperar-senha"
                name="new-password"
                icon={LockKeyhole}
                autoComplete="new-password"
                placeholder="Escolha uma nova senha"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value);
                  setErrors((previous) => ({
                    ...previous,
                    password: undefined,
                    form: undefined,
                  }));
                }}
                invalid={Boolean(errors.password)}
                disabled={busy}
              />
            </Field>

            <Field id="recuperar-confirmar" label="Confirmar nova senha" error={errors.confirm}>
              <PasswordInput
                id="recuperar-confirmar"
                name="confirm-password"
                icon={LockKeyhole}
                autoComplete="new-password"
                placeholder="Repita a nova senha"
                value={confirm}
                onChange={(event) => {
                  setConfirm(event.target.value);
                  setErrors((previous) => ({
                    ...previous,
                    confirm: undefined,
                    form: undefined,
                  }));
                }}
                invalid={Boolean(errors.confirm)}
                disabled={busy}
              />
            </Field>

            <button type="submit" disabled={busy} className="btn-primary mt-1 w-full">
              {busy ? (
                <>
                  <Loader2 size={15} aria-hidden="true" className="animate-spin" />
                  Redefinindo…
                </>
              ) : (
                <>
                  <ShieldCheck size={15} aria-hidden="true" />
                  Redefinir senha
                </>
              )}
            </button>

            <button
              type="button"
              className="link-quiet justify-center"
              onClick={() => {
                setStep("request");
                setErrors({});
                setNewPassword("");
                setConfirm("");
              }}
            >
              Usar outro identificador
            </button>
          </form>
        </div>
      ) : null}

      {step === "done" ? (
        <div className="flex flex-col items-center text-center">
          <span className="icon-tile h-12 w-12">
            <CheckCircle2 size={21} aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-[1.3rem] leading-tight font-semibold text-white">
            {mode === "local" ? "Senha redefinida" : "Verifique o seu e-mail"}
          </h2>
          <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-slate-300/80">
            {mode === "local"
              ? "A sua senha foi atualizada. Entre com a nova senha para acessar o painel."
              : "Se existir uma conta com esse identificador, o link de redefinição chegará ao e-mail cadastrado em alguns instantes. Confira também a caixa de spam."}
          </p>
          <button
            type="button"
            className="btn-primary mt-6 w-full"
            onClick={() => onNavigate("entrar")}
          >
            Ir para o login
            <ArrowRight size={15} strokeWidth={2.3} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </AuthFrame>
  );
}

/* ================================================================ REDEFINIR SENHA */

export function ResetPasswordPage({ onNavigate }: { onNavigate: NavigateFn }) {
  const { mode, passwordRecovery, updatePassword } = useAuth();
  const { notify } = useToast();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{
    password?: string;
    confirm?: string;
    form?: string;
  }>({});
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const nextErrors: { password?: string; confirm?: string } = {};
    const passwordError = validatePassword(password);
    if (passwordError) nextErrors.password = passwordError;
    if (!confirm) nextErrors.confirm = "Confirme a nova senha.";
    else if (confirm !== password) nextErrors.confirm = "As senhas não coincidem.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      await updatePassword(password);
      notify("Senha redefinida. Você já está conectado.", "success");
      onNavigate("painel");
    } catch (cause) {
      setErrors({
        form:
          cause instanceof Error
            ? cause.message
            : "Não foi possível alterar a senha. Solicite um novo link e tente novamente.",
      });
    } finally {
      setBusy(false);
    }
  }

  if (!passwordRecovery) {
    return (
      <AuthFrame
        eyebrow="Redefinir senha"
        title="Link de redefinição"
        lead="Este endereço serve para definir uma nova senha a partir do link enviado por e-mail."
      >
        <div className="flex flex-col items-center text-center">
          <span className="icon-tile h-12 w-12">
            <ShieldCheck size={21} aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-[1.3rem] leading-tight font-semibold text-white">
            Link inválido ou expirado
          </h2>
          <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-slate-300/80">
            {mode === "supabase"
              ? "O link de redefinição pode ter expirado ou já ter sido usado. Solicite um novo link para continuar."
              : "A redefinição por link é usada quando o Supabase está conectado. Nesta prévia local, use a recuperação de senha para definir uma nova senha."}
          </p>
          <button
            type="button"
            className="btn-primary mt-6 w-full"
            onClick={() => onNavigate("recuperar-senha")}
          >
            Solicitar redefinição
          </button>
          <a href={routeHref("entrar")} className="link-quiet mt-2 justify-center">
            Voltar para o login
          </a>
        </div>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      eyebrow="Redefinir senha"
      title={
        <>
          Defina uma <span className="text-gradient">nova senha</span>
        </>
      }
      lead="Você abriu um link de recuperação. Escolha uma senha nova para a sua conta."
    >
      <CardHead
        icon={ShieldCheck}
        title="Nova senha"
        hint="Mínimo de 8 caracteres, com letras e números."
      />

      <form noValidate onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        {errors.form ? <FormAlert>{errors.form}</FormAlert> : null}

        <Field
          id="redefinir-senha"
          label="Nova senha"
          error={errors.password}
          hint="Use pelo menos uma letra e um número."
        >
          <PasswordInput
            id="redefinir-senha"
            name="new-password"
            icon={LockKeyhole}
            autoComplete="new-password"
            placeholder="Escolha uma nova senha"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setErrors((previous) => ({ ...previous, password: undefined, form: undefined }));
            }}
            invalid={Boolean(errors.password)}
            disabled={busy}
          />
        </Field>

        <Field id="redefinir-confirmar" label="Confirmar nova senha" error={errors.confirm}>
          <PasswordInput
            id="redefinir-confirmar"
            name="confirm-password"
            icon={LockKeyhole}
            autoComplete="new-password"
            placeholder="Repita a nova senha"
            value={confirm}
            onChange={(event) => {
              setConfirm(event.target.value);
              setErrors((previous) => ({ ...previous, confirm: undefined, form: undefined }));
            }}
            invalid={Boolean(errors.confirm)}
            disabled={busy}
          />
        </Field>

        <button type="submit" disabled={busy} className="btn-primary mt-1 w-full">
          {busy ? (
            <>
              <Loader2 size={15} aria-hidden="true" className="animate-spin" />
              Salvando…
            </>
          ) : (
            <>
              <ShieldCheck size={15} aria-hidden="true" />
              Salvar nova senha
            </>
          )}
        </button>
      </form>
    </AuthFrame>
  );
}

import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Database,
  Image as ImageIcon,
  Loader2,
  Save,
  UserRound,
} from "lucide-react";
import { Field, FormAlert, TextArea, TextInput } from "@/components/FormControls";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { useToast } from "@/components/Toast";
import { UserAvatar } from "@/components/UserAvatar";
import { useAuth } from "@/context/AuthContext";
import { useProjects } from "@/context/ProjectsContext";
import { routeHref } from "@/lib/navigation";
import {
  LIMITS,
  validateAvatarUrl,
  validateBio,
  validateDisplayName,
} from "@/lib/validation";

/**
 * Edição do perfil: nome de exibição, foto (link https) e biografia.
 * Nome de usuário e e-mail são fixos nesta versão; a senha só muda pelo
 * fluxo de recuperação.
 */
export function EditProfilePage() {
  const { user, updateProfile, mode } = useAuth();
  const { refresh } = useProjects();
  const { notify } = useToast();

  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [errors, setErrors] = useState<{
    displayName?: string;
    avatarUrl?: string;
    bio?: string;
    form?: string;
  }>({});
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const nextErrors: { displayName?: string; avatarUrl?: string; bio?: string } = {};
    const nameError = validateDisplayName(displayName);
    if (nameError) nextErrors.displayName = nameError;
    const avatarError = validateAvatarUrl(avatarUrl);
    if (avatarError) nextErrors.avatarUrl = avatarError;
    const bioError = validateBio(bio);
    if (bioError) nextErrors.bio = bioError;

    setErrors(nextErrors);
    setSaved(false);
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      await updateProfile({
        displayName,
        avatarUrl: avatarUrl.trim() ? avatarUrl.trim() : null,
        bio: bio.trim() ? bio.trim() : null,
      });
      // Os cards autorais mostram o nome e a foto atuais do perfil.
      await refresh();
      setSaved(true);
      notify("Perfil atualizado.", "success");
    } catch (cause) {
      setErrors({
        form: cause instanceof Error ? cause.message : "Não foi possível salvar o perfil.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36 lg:pt-40">
      <SectionHeading
        eyebrow="Sua conta"
        title={
          <>
            Editar <span className="text-gradient">perfil</span>
          </>
        }
        lead="Atualize a foto, o nome de exibição e a biografia. Eles aparecem no seu painel e nos projetos que você publica."
      />

      <div className="mt-9 grid gap-5 lg:grid-cols-[0.82fr_1.18fr] lg:gap-6">
        <Reveal className="h-full">
          <section
            aria-labelledby="perfil-previa"
            className="panel relative flex h-full flex-col overflow-hidden p-6 sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.16),transparent_70%)]"
            />

            <p className="eyebrow relative">Prévia pública</p>
            <div className="relative mt-6 flex flex-col items-center text-center">
              <UserAvatar
                name={displayName.trim() || user.username}
                src={avatarUrl.trim() || null}
                className="h-24 w-24 text-3xl"
              />
              <h2
                id="perfil-previa"
                className="mt-4 max-w-full font-display text-[1.4rem] leading-tight font-semibold tracking-[-0.02em] break-words text-white"
              >
                {displayName.trim() || user.displayName}
              </h2>
              <p className="mt-1.5 text-[13px] text-cyan-100/80">@{user.username}</p>
              <p className="mt-3 max-w-xs text-[12.5px] leading-relaxed break-words text-slate-400">
                {bio.trim() || "Sua biografia aparece aqui."}
              </p>
            </div>

            <div className="relative mt-6 flex justify-center">
              <span className="chip">
                <Database size={12} aria-hidden="true" />
                {mode === "supabase" ? "Perfil no Supabase" : "Perfil no modo local"}
              </span>
            </div>
          </section>
        </Reveal>

        <Reveal delay={90}>
          <form
            noValidate
            onSubmit={handleSubmit}
            className="panel relative flex flex-col gap-5 overflow-hidden p-6 sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.14),transparent_70%)]"
            />

            {errors.form ? (
              <div className="relative">
                <FormAlert>{errors.form}</FormAlert>
              </div>
            ) : null}

            {saved ? (
              <div className="relative">
                <FormAlert tone="success">Perfil atualizado com sucesso.</FormAlert>
              </div>
            ) : null}

            <div className="relative grid gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3.5 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.18em] text-slate-400 uppercase">
                  Nome de usuário
                </p>
                <p className="mt-1 truncate text-[13.5px] font-medium text-slate-100">
                  @{user.username}
                </p>
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.18em] text-slate-400 uppercase">
                  E-mail
                </p>
                <p className="mt-1 truncate text-[13.5px] font-medium text-slate-100">
                  {user.email}
                </p>
              </div>
            </div>
            <p className="relative -mt-2 text-[12px] leading-relaxed text-slate-400">
              O nome de usuário e o e-mail não podem ser alterados por aqui.
            </p>

            <Field
              id="perfil-nome"
              label="Nome de exibição"
              error={errors.displayName}
              hint="De 2 a 40 caracteres. É o nome mostrado no painel e nos seus cards."
              className="relative"
            >
              <TextInput
                id="perfil-nome"
                name="displayName"
                icon={UserRound}
                type="text"
                autoComplete="name"
                placeholder="Como você quer ser chamado"
                value={displayName}
                onChange={(event) => {
                  setDisplayName(event.target.value);
                  setSaved(false);
                  setErrors((previous) => ({
                    ...previous,
                    displayName: undefined,
                    form: undefined,
                  }));
                }}
                invalid={Boolean(errors.displayName)}
                disabled={busy}
                maxLength={LIMITS.displayNameMax}
              />
            </Field>

            <Field
              id="perfil-avatar"
              label="Link da foto de perfil"
              error={errors.avatarUrl}
              hint="Opcional. Use um link https:// direto para a imagem. Sem foto, mostramos as suas iniciais."
              className="relative"
            >
              <TextInput
                id="perfil-avatar"
                name="avatarUrl"
                icon={ImageIcon}
                type="url"
                inputMode="url"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="https://exemplo.com/foto.jpg"
                value={avatarUrl}
                onChange={(event) => {
                  setAvatarUrl(event.target.value);
                  setSaved(false);
                  setErrors((previous) => ({
                    ...previous,
                    avatarUrl: undefined,
                    form: undefined,
                  }));
                }}
                invalid={Boolean(errors.avatarUrl)}
                disabled={busy}
                maxLength={LIMITS.urlMax}
              />
            </Field>

            <Field
              id="perfil-bio"
              label="Biografia"
              error={errors.bio}
              hint={`${bio.length}/${LIMITS.bioMax} caracteres. Opcional.`}
              className="relative"
            >
              <TextArea
                id="perfil-bio"
                name="bio"
                rows={3}
                placeholder="Conte em poucas linhas o que você cria."
                value={bio}
                onChange={(event) => {
                  setBio(event.target.value);
                  setSaved(false);
                  setErrors((previous) => ({ ...previous, bio: undefined, form: undefined }));
                }}
                invalid={Boolean(errors.bio)}
                disabled={busy}
                maxLength={LIMITS.bioMax}
              />
            </Field>

            <div className="relative flex flex-col-reverse gap-2.5 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center sm:justify-end">
              <a href={routeHref("painel")} className="btn-ghost btn-sm">
                <ArrowLeft size={15} aria-hidden="true" />
                Voltar ao painel
              </a>
              <button type="submit" disabled={busy} className="btn-primary btn-sm">
                {busy ? (
                  <>
                    <Loader2 size={15} aria-hidden="true" className="animate-spin" />
                    Salvando…
                  </>
                ) : (
                  <>
                    <Save size={15} aria-hidden="true" />
                    Salvar alterações
                  </>
                )}
              </button>
            </div>
          </form>
        </Reveal>
      </div>
    </div>
  );
}

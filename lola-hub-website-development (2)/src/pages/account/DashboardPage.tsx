import { useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Database,
  Layers,
  Loader2,
  LogOut,
  Mail,
  Pencil,
  Plus,
} from "lucide-react";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { CoverImage } from "@/components/CoverImage";
import { FormAlert } from "@/components/FormControls";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { useToast } from "@/components/Toast";
import { UserAvatar } from "@/components/UserAvatar";
import { useAuth } from "@/context/AuthContext";
import { useProjects } from "@/context/ProjectsContext";
import { formatDate } from "@/lib/format";
import { routeHref, type NavigateFn } from "@/lib/navigation";

/** Painel do usuário: perfil, quantidade de projetos publicados e atalhos da conta. */
export function DashboardPage({ onNavigate }: { onNavigate: NavigateFn }) {
  const { user, signOut, mode } = useAuth();
  const { communityProjects, loading, error, refresh } = useProjects();
  const { notify } = useToast();
  const [signingOut, setSigningOut] = useState(false);

  if (!user) return null;

  const myProjects = communityProjects.filter((project) => project.authorId === user.id);
  const recent = myProjects.slice(0, 3);
  const memberSince = formatDate(user.createdAt.slice(0, 10), "long");

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      notify("Você saiu da sua conta.", "info");
      onNavigate("inicio");
    } catch (cause) {
      notify(
        cause instanceof Error ? cause.message : "Não foi possível sair da conta. Tente novamente.",
        "error",
      );
      setSigningOut(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36 lg:pt-40">
      <SectionHeading
        eyebrow="Sua conta"
        title={
          <>
            Painel do <span className="text-gradient">usuário</span>
          </>
        }
        lead={`Olá, ${user.displayName}. Este é o seu espaço para publicar e acompanhar os seus projetos.`}
      />

      <div className="mt-9 grid gap-5 lg:grid-cols-[1.12fr_0.88fr] lg:gap-6">
        <div className="flex flex-col gap-5 lg:gap-6">
          <Reveal>
            <section
              aria-labelledby="painel-perfil"
              className="panel relative overflow-hidden p-6 sm:p-8"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.16),transparent_70%)]"
              />

              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <UserAvatar
                    name={user.displayName}
                    src={user.avatarUrl}
                    className="h-16 w-16 text-xl sm:h-20 sm:w-20 sm:text-2xl"
                  />
                  <div className="min-w-0">
                    <h2
                      id="painel-perfil"
                      className="font-display text-[1.45rem] leading-tight font-semibold tracking-[-0.02em] text-white"
                    >
                      {user.displayName}
                    </h2>
                    <p className="mt-1 text-[13px] text-cyan-100/80">@{user.username}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-[12px] text-slate-400">
                      <Mail
                        size={13}
                        aria-hidden="true"
                        className="flex-none text-cyan-300/70"
                      />
                      <span className="truncate">{user.email}</span>
                    </p>
                  </div>
                </div>

                <span className="chip w-fit">
                  <Database size={12} aria-hidden="true" />
                  {mode === "supabase" ? "Supabase" : "Modo local"}
                </span>
              </div>

              {user.bio ? (
                <p className="relative mt-5 max-w-xl text-[13.5px] leading-relaxed text-slate-300/80">
                  {user.bio}
                </p>
              ) : null}

              <div className="relative mt-5 flex flex-wrap gap-2">
                <span className="chip">
                  <CalendarDays size={12} aria-hidden="true" />
                  No hub desde {memberSince}
                </span>
              </div>
            </section>
          </Reveal>

          <Reveal delay={70}>
            <div className="grid gap-4 sm:grid-cols-2">
              <section className="panel p-6" aria-label="Projetos publicados">
                <p className="eyebrow">Projetos publicados</p>
                <p className="mt-4 font-display text-[2.4rem] leading-none font-semibold tracking-[-0.035em] text-white">
                  <AnimatedNumber value={myProjects.length} padStart={2} />
                </p>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-slate-400">
                  Todos aparecem na página pública de projetos.
                </p>
              </section>

              <section className="panel p-6" aria-label="Tempo de hub">
                <p className="eyebrow">No Lola Hub desde</p>
                <p className="mt-4 font-display text-[1.35rem] leading-tight font-semibold tracking-[-0.02em] text-white">
                  {memberSince}
                </p>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-slate-400">
                  Sua conta está ativa e o acesso à área de membros é liberado.
                </p>
              </section>
            </div>
          </Reveal>

          <Reveal delay={130}>
            <section aria-labelledby="painel-recentes" className="panel p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="painel-recentes"
                  className="font-display text-[1.2rem] leading-tight font-semibold text-white"
                >
                  Seus projetos recentes
                </h2>
                {myProjects.length > 0 ? (
                  <a href={routeHref("meus-projetos")} className="link-quiet">
                    Ver todos
                    <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
                  </a>
                ) : null}
              </div>

              {error ? (
                <div className="mt-4">
                  <FormAlert>{error}</FormAlert>
                  <button
                    type="button"
                    onClick={() => void refresh()}
                    className="btn-soft mt-3"
                  >
                    Tentar novamente
                  </button>
                </div>
              ) : null}

              {!error && loading && myProjects.length === 0 ? (
                <p className="mt-4 inline-flex items-center gap-2 text-[13px] text-slate-400">
                  <Loader2 size={14} aria-hidden="true" className="animate-spin" />
                  Carregando os seus projetos…
                </p>
              ) : null}

              {!error && !loading && myProjects.length === 0 ? (
                <div className="mt-5 flex flex-col items-start gap-4 rounded-2xl border border-dashed border-white/[0.1] bg-white/[0.015] px-5 py-6">
                  <p className="font-display text-[1.05rem] font-semibold text-white">
                    Você ainda não publicou projetos.
                  </p>
                  <p className="max-w-md text-[13px] leading-relaxed text-slate-400">
                    Cole o link de um script, escolha uma imagem de capa e publique. O card aparece
                    automaticamente no catálogo público, com o seu nome e a data.
                  </p>
                  <a href={routeHref("publicar")} className="btn-primary btn-sm">
                    <Plus size={15} aria-hidden="true" />
                    Publicar meu primeiro projeto
                  </a>
                </div>
              ) : null}

              {recent.length > 0 ? (
                <ul className="mt-5 flex flex-col gap-3">
                  {recent.map((project) => (
                    <li key={project.id}>
                      <div className="flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3">
                        <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-xl bg-[#050b14] sm:w-28">
                          <CoverImage
                            src={project.cover}
                            alt={`Capa do projeto ${project.title}`}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-[1rem] leading-tight font-semibold text-white">
                            {project.title}
                          </p>
                          <p className="mt-1.5 text-[11.5px] text-slate-400">
                            {project.category} · {formatDate(project.publishedAt, "short")}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          </Reveal>
        </div>

        <Reveal delay={90} className="h-full">
          <aside
            aria-labelledby="painel-acoes"
            className="panel relative flex h-full flex-col overflow-hidden p-6 sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.16),transparent_70%)]"
            />

            <h2
              id="painel-acoes"
              className="relative font-display text-[1.2rem] leading-tight font-semibold text-white"
            >
              Ações da conta
            </h2>
            <p className="relative mt-2 text-[12.5px] leading-relaxed text-slate-400">
              Publique um projeto novo ou cuide do que já está no ar.
            </p>

            <div className="relative mt-6 flex flex-col gap-2.5">
              <a href={routeHref("publicar")} className="btn-primary w-full">
                <Plus size={16} aria-hidden="true" />
                Publicar projeto
              </a>
              <a href={routeHref("meus-projetos")} className="btn-ghost w-full">
                <Layers size={16} aria-hidden="true" />
                Meus projetos
              </a>
              <a href={routeHref("editar-perfil")} className="btn-ghost w-full">
                <Pencil size={16} aria-hidden="true" />
                Editar perfil
              </a>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={signingOut}
                className="btn-ghost w-full"
              >
                {signingOut ? (
                  <Loader2 size={16} aria-hidden="true" className="animate-spin" />
                ) : (
                  <LogOut size={16} aria-hidden="true" />
                )}
                {signingOut ? "Saindo…" : "Sair da conta"}
              </button>
            </div>

            <p className="relative mt-6 border-t border-white/[0.07] pt-4 text-[11.5px] leading-relaxed text-slate-400">
              Cada pessoa só pode editar ou excluir os projetos que publicou. A moderação pode
              remover conteúdos que violem as regras do hub.
            </p>
          </aside>
        </Reveal>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { CoverImage } from "@/components/CoverImage";
import { FormAlert } from "@/components/FormControls";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/context/AuthContext";
import { useProjects } from "@/context/ProjectsContext";
import type { Project } from "@/data/projects";
import { formatDate } from "@/lib/format";
import { routeHref } from "@/lib/navigation";

/**
 * Gerenciamento dos projetos do próprio usuário: editar e excluir (com
 * confirmação). As permissões também são verificadas no serviço de dados.
 */
export function MyProjectsPage() {
  const { user } = useAuth();
  const { communityProjects, loading, error, refresh, deleteProject } = useProjects();
  const { notify } = useToast();
  const [target, setTarget] = useState<Project | null>(null);
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const myProjects = communityProjects.filter((project) => project.authorId === user.id);

  async function confirmDelete() {
    if (!target || busy) return;
    setBusy(true);
    try {
      await deleteProject(target.id);
      setTarget(null);
      notify("Projeto excluído. Ele não aparece mais no catálogo público.", "success");
    } catch (cause) {
      notify(
        cause instanceof Error ? cause.message : "Não foi possível excluir o projeto.",
        "error",
      );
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
            Meus <span className="text-gradient">projetos</span>
          </>
        }
        lead="Edite as informações ou exclua um projeto. As mudanças aparecem na hora na página pública."
        align="between"
        action={
          <a href={routeHref("publicar")} className="btn-primary btn-sm">
            <Plus size={15} aria-hidden="true" />
            Publicar projeto
          </a>
        }
      />

      {error ? (
        <Reveal className="mt-8">
          <FormAlert>{error}</FormAlert>
          <button type="button" onClick={() => void refresh()} className="btn-soft mt-3">
            Tentar novamente
          </button>
        </Reveal>
      ) : null}

      {loading && myProjects.length === 0 ? (
        <p className="mt-8 inline-flex items-center gap-2 text-[13px] text-slate-400">
          <Loader2 size={14} aria-hidden="true" className="animate-spin" />
          Carregando os seus projetos…
        </p>
      ) : null}

      {!loading && !error && myProjects.length === 0 ? (
        <Reveal className="mt-8">
          <div className="panel flex flex-col items-center px-6 py-12 text-center">
            <span className="icon-tile h-12 w-12">
              <Plus size={21} aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-display text-[1.4rem] leading-tight font-semibold tracking-[-0.02em] text-white">
              Nenhum projeto publicado ainda
            </h2>
            <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-slate-400">
              Publique o seu primeiro projeto colando o link do script. Em poucos segundos ele vira
              um card no catálogo público.
            </p>
            <a href={routeHref("publicar")} className="btn-primary mt-6">
              <Plus size={16} aria-hidden="true" />
              Publicar projeto
            </a>
          </div>
        </Reveal>
      ) : null}

      {myProjects.length > 0 ? (
        <ul className="mt-8 flex flex-col gap-4">
          {myProjects.map((project) => (
            <li key={project.id}>
              <article className="panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
                <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl bg-[#050b14] sm:w-48">
                  <CoverImage
                    src={project.cover}
                    alt={`Capa do projeto ${project.title}`}
                    width={480}
                    height={270}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip">{project.category}</span>
                    <span className="text-[11.5px] text-slate-400">
                      Publicado em{" "}
                      <time dateTime={project.publishedAt}>
                        {formatDate(project.publishedAt, "short")}
                      </time>
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-[1.15rem] leading-tight font-semibold tracking-[-0.01em] text-white">
                    {project.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-slate-300/75">
                    {project.tagline}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col gap-2.5 sm:w-36">
                  <a
                    href={routeHref("publicar", { editar: project.id })}
                    className="btn-soft w-full"
                  >
                    <Pencil size={15} aria-hidden="true" />
                    Editar
                  </a>
                  <button
                    type="button"
                    onClick={() => setTarget(project)}
                    className="btn-danger w-full"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    Excluir
                  </button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="mt-8 flex items-start gap-2.5 text-[12.5px] leading-relaxed text-slate-400">
        <span aria-hidden="true" className="mt-2 h-1 w-1 flex-none rounded-full bg-cyan-300/70" />
        Os scripts são exibidos como texto para consulta e cópia. O Lola Hub não executa código no
        seu navegador.
      </p>

      {target ? (
        <ConfirmDialog
          title="Excluir projeto?"
          description={`“${target.title}” será removido do catálogo público do Lola Hub. Essa ação não pode ser desfeita.`}
          confirmLabel="Excluir projeto"
          busyLabel="Excluindo…"
          busy={busy}
          onConfirm={() => void confirmDelete()}
          onCancel={() => {
            if (!busy) setTarget(null);
          }}
        />
      ) : null}
    </div>
  );
}

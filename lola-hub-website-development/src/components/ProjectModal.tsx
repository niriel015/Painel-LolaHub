import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import {
  CalendarDays,
  Check,
  ExternalLink,
  Pencil,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { CopyButton } from "@/components/CopyButton";
import { CoverImage } from "@/components/CoverImage";
import { UserAvatar } from "@/components/UserAvatar";
import type { Project } from "@/data/projects";
import { useScrollLock } from "@/hooks/useScrollLock";
import { formatDate } from "@/lib/format";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

type ProjectModalProps = {
  project: Project;
  onClose: () => void;
  /** Presentes somente quando quem está vendo é o autor do projeto. */
  onEdit?: () => void;
  onDelete?: () => void;
};

/**
 * Visualização completa do projeto em uma caixa de diálogo acessível:
 * foco preso, Esc para fechar, clique fora para fechar, rolagem do fundo
 * travada e foco devolvido ao botão que abriu o modal.
 *
 * Projetos publicados pela comunidade mostram o autor, o botão "Abrir projeto"
 * (link externo validado) e, para o dono, as ações de editar e excluir.
 */
export function ProjectModal({ project, onClose, onEdit, onDelete }: ProjectModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  useScrollLock(true);

  const isCommunity = Boolean(project.isUserProject);
  const authorName = project.authorName?.trim() || "Membro do hub";

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    panelRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Se houver um diálogo de confirmação aberto por cima (ex.: excluir),
      // o Esc pertence a ele — o modal de baixo permanece aberto.
      if (document.querySelector('[role="alertdialog"]')) return;
      event.preventDefault();
      onClose();
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [onClose]);

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") return;

    const panel = panelRef.current;
    if (!panel) return;

    const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (element) => element.offsetParent !== null,
    );

    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === first || active === panel) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6">
      <div
        aria-hidden="true"
        onMouseDown={onClose}
        className="absolute inset-0 bg-[#02060d]/80 backdrop-blur-md motion-safe:animate-[fade-in_0.3s_ease-out_both]"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="panel relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-[28px] border-white/10 bg-gradient-to-b from-[#08121f] to-[#04070f] shadow-[0_40px_120px_-30px_rgba(6,80,180,0.7)] outline-none motion-safe:animate-[modal-in_0.45s_ease-out_both] sm:max-h-[88vh] sm:max-w-3xl sm:rounded-[28px]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar projeto"
          className="absolute top-3.5 right-3.5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#04070f]/70 text-slate-200 backdrop-blur-md transition-colors duration-300 hover:border-cyan-300/40 hover:bg-cyan-400/15 hover:text-white"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="relative h-44 w-full shrink-0 overflow-hidden sm:h-60">
            <CoverImage
              src={project.cover}
              alt={`Capa do projeto ${project.title}`}
              loading="eager"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#050c17] via-[#050c17]/25 to-transparent"
            />
            <div className="absolute bottom-4 left-5 flex flex-wrap items-center gap-2 sm:left-8">
              <span className="chip bg-[#04121f]/60">
                <CalendarDays size={12} aria-hidden="true" />
                {formatDate(project.publishedAt, "long")}
              </span>
              {project.version ? (
                <span className="chip bg-[#04121f]/60 font-mono">v{project.version}</span>
              ) : null}
            </div>
          </div>

          <div className="px-5 pt-5 pb-6 sm:px-8 sm:pt-6 sm:pb-8">
            <p className="eyebrow">{project.category}</p>
            <h2
              id="project-modal-title"
              className="mt-3 font-display text-[1.65rem] leading-[1.08] font-semibold tracking-[-0.025em] text-white sm:text-[2.05rem]"
            >
              {project.title}
            </h2>

            {project.tagline !== project.description ? (
              <p className="mt-3 text-[14.5px] leading-relaxed text-cyan-100/80 sm:text-[15px]">
                {project.tagline}
              </p>
            ) : null}

            <p className="mt-4 text-[14px] leading-relaxed text-slate-300/80">
              {project.description}
            </p>

            {isCommunity ? (
              <div className="mt-4 flex items-center gap-2.5">
                <UserAvatar
                  name={authorName}
                  src={project.authorAvatarUrl ?? null}
                  className="h-8 w-8 text-[11px]"
                />
                <p className="text-[12.5px] leading-snug text-slate-300/80">
                  Publicado por{" "}
                  <span className="font-semibold text-white">{authorName}</span>
                  {project.authorUsername ? (
                    <span className="text-cyan-100/70"> @{project.authorUsername}</span>
                  ) : null}
                </p>
              </div>
            ) : null}

            {project.highlights.length > 0 ? (
              <>
                <h3 className="mt-7 font-mono text-[10.5px] font-medium tracking-[0.2em] text-cyan-200/70 uppercase">
                  Destaques
                </h3>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {project.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-slate-200/90"
                    >
                      <span className="mt-0.5 inline-flex h-5 w-5 flex-none items-center justify-center rounded-full border border-cyan-300/25 bg-cyan-400/10 text-cyan-200">
                        <Check size={12} strokeWidth={2.6} aria-hidden="true" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            {project.tags.length > 0 ? (
              <div className="mt-7 flex flex-wrap gap-2" aria-label="Etiquetas do projeto">
                {project.tags.map((tag) => (
                  <span key={tag} className="chip font-mono tracking-wide">
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}

            <div className="mt-7">
              <h3 className="font-mono text-[10.5px] font-medium tracking-[0.2em] text-cyan-200/70 uppercase">
                Código do projeto
              </h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-400">
                Texto para consulta e cópia. Nada é executado no navegador.
              </p>
              <CodeBlock
                className="mt-3"
                code={project.script}
                filename={isCommunity ? "script.lua" : `${project.id}.lua`}
                maxHeightClass="max-h-[300px]"
              />
            </div>

            {project.requirements.length > 0 ? (
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
                <ShieldCheck
                  size={15}
                  aria-hidden="true"
                  className="mt-0.5 flex-none text-cyan-300/80"
                />
                <p className="text-[12.5px] leading-relaxed text-slate-400">
                  <span className="font-semibold text-slate-200">Requisitos:</span>{" "}
                  {project.requirements.join(" · ")}.
                </p>
              </div>
            ) : null}
          </div>
        </div>

        <div className="border-t border-white/[0.07] bg-[#040a13]/90 px-5 py-4 sm:px-8">
          {isCommunity ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[12px] leading-relaxed text-slate-400">
                  Copie o script ou abra o projeto quando quiser.
                </p>
                {onEdit || onDelete ? (
                  <div className="flex gap-2.5">
                    {onEdit ? (
                      <button
                        type="button"
                        onClick={onEdit}
                        className="btn-ghost btn-sm flex-1 sm:flex-none"
                      >
                        <Pencil size={14} aria-hidden="true" />
                        Editar
                      </button>
                    ) : null}
                    {onDelete ? (
                      <button
                        type="button"
                        onClick={onDelete}
                        className="btn-danger flex-1 sm:flex-none"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        Excluir
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:justify-end">
                {project.url ? (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="btn-ghost btn-sm"
                  >
                    Abrir projeto
                    <ExternalLink size={14} strokeWidth={2.2} aria-hidden="true" />
                  </a>
                ) : null}
                <button type="button" onClick={onClose} className="btn-ghost btn-sm">
                  Fechar
                </button>
                <CopyButton
                  code={project.script}
                  label="Copiar script"
                  variant="primary"
                  className="btn-sm"
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[12px] leading-relaxed text-slate-400">
                Copie o script ou consulte o código quando quiser.
              </p>
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-end">
                <button type="button" onClick={onClose} className="btn-ghost btn-sm">
                  Fechar
                </button>
                <CopyButton
                  code={project.script}
                  label="Copiar script"
                  variant="primary"
                  className="btn-sm"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

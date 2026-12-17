import {
  ArrowUpRight,
  Boxes,
  CalendarDays,
  Download,
  Gauge,
  Globe2,
  LayoutDashboard,
  UserRound,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { CoverImage } from "@/components/CoverImage";
import type { Category, Project } from "@/data/projects";
import { formatDate } from "@/lib/format";

const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  Carregadores: Download,
  Interface: LayoutDashboard,
  Desempenho: Gauge,
  Mundo: Globe2,
  Framework: Boxes,
  Automação: Workflow,
};

type ProjectCardProps = {
  project: Project;
  onOpen: (project: Project) => void;
};

/**
 * Card de projeto com proporções fixas: a capa ocupa sempre uma caixa 16:9
 * com object-fit: cover, então todos os cards de uma mesma linha têm a mesma
 * altura de imagem e o mesmo alinhamento interno.
 *
 * Projetos publicados pela comunidade usam exatamente o mesmo card; a única
 * diferença é que a linha de metadados mostra o autor (@usuario) no lugar da
 * versão, mantendo a mesma altura de linha.
 */
export function ProjectCard({ project, onOpen }: ProjectCardProps) {
  const CategoryIcon = CATEGORY_ICONS[project.category];
  const titleId = `projeto-${project.id}-titulo`;
  const isCommunity = Boolean(project.isUserProject);
  const authorHandle = project.authorUsername?.trim();

  return (
    <article
      aria-labelledby={titleId}
      className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-white/[0.08] bg-gradient-to-b from-[#0a1524] to-[#050b13] shadow-[0_18px_50px_-30px_rgba(0,0,0,0.9)] transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-cyan-300/25 hover:shadow-[0_34px_80px_-30px_rgba(14,165,233,0.5)]"
    >
      {/* Capa — mesma caixa 16:9 em todos os cards */}
      <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-[#050b14]">
        <CoverImage
          src={project.cover}
          alt={`Capa do projeto ${project.title}`}
          loading="lazy"
          className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050b13] via-transparent to-transparent"
        />
        <span className="chip absolute top-4 left-4 bg-[#04121f]/70">
          <CategoryIcon size={12} aria-hidden="true" />
          {project.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-slate-400">
          <CalendarDays size={13} aria-hidden="true" className="flex-none text-cyan-300/70" />
          <time dateTime={project.publishedAt}>{formatDate(project.publishedAt, "short")}</time>
          <span aria-hidden="true" className="mx-0.5 h-1 w-1 rounded-full bg-slate-500" />
          {isCommunity && authorHandle ? (
            <span
              className="inline-flex max-w-[10.5rem] items-center gap-1 font-mono text-[10.5px] whitespace-nowrap text-cyan-200/60"
              title={project.authorName ? `Publicado por ${project.authorName}` : undefined}
            >
              <UserRound size={12} aria-hidden="true" className="flex-none" />
              <span className="truncate">@{authorHandle}</span>
            </span>
          ) : (
            <span className="font-mono text-[10.5px] text-cyan-200/60">v{project.version}</span>
          )}
        </div>

        <h3
          id={titleId}
          className="mt-3 font-display text-[1.3rem] leading-tight font-semibold tracking-[-0.01em] text-white transition-colors duration-300 group-hover:text-cyan-100"
        >
          {project.title}
        </h3>

        <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-relaxed text-slate-300/75">
          {project.tagline}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          <CopyButton
            code={project.script}
            label={isCommunity ? "Copiar script" : "Copiar código"}
            className="min-w-[150px] flex-1 basis-[150px]"
          />
          <button
            type="button"
            onClick={() => onOpen(project)}
            aria-label={`Ver projeto ${project.title}`}
            className="link-quiet group/see shrink-0"
          >
            Ver projeto
            <ArrowUpRight
              size={15}
              strokeWidth={2.2}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover/see:translate-x-0.5 group-hover/see:-translate-y-0.5"
            />
          </button>
        </div>
      </div>
    </article>
  );
}

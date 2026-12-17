import { useMemo, useRef, useState } from "react";
import { Info, Plus, Search, SearchX, X } from "lucide-react";
import { FormAlert } from "@/components/FormControls";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { useProjects } from "@/context/ProjectsContext";
import { CATEGORIES, type Category, type Project } from "@/data/projects";
import { normalizeText } from "@/lib/format";
import { cn } from "@/utils/cn";

type ProjectFilter = "Todas" | Category;

const FILTERS: ProjectFilter[] = ["Todas", ...CATEGORIES];

type ProjectsProps = {
  onOpenProject: (project: Project) => void;
  /** Publicar projeto (quem não tem sessão é levado ao login antes). */
  onPublish: () => void;
};

/**
 * Biblioteca de projetos: busca sem acentos, filtro por categoria e grid
 * responsivo com cards de proporções idênticas. Inclui os projetos fixos do
 * hub e os projetos publicados pela comunidade (carregados do banco).
 */
export function Projects({ onOpenProject, onPublish }: ProjectsProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ProjectFilter>("Todas");
  const searchRef = useRef<HTMLInputElement>(null);

  // `projects` = catálogo fixo + projetos publicados por usuários.
  const { allProjects: projects, error, refresh } = useProjects();

  const results = useMemo(() => {
    const terms = normalizeText(query.trim()).split(/\s+/).filter(Boolean);

    return projects.filter((project) => {
      if (filter !== "Todas" && project.category !== filter) return false;
      if (terms.length === 0) return true;

      const haystack = normalizeText(
        [project.title, project.tagline, project.description, project.category, ...project.tags].join(
          " ",
        ),
      );
      return terms.every((term) => haystack.includes(term));
    });
  }, [projects, query, filter]);

  function clearFilters() {
    setQuery("");
    setFilter("Todas");
    searchRef.current?.focus();
  }

  const trimmedQuery = query.trim();
  const hasActiveFilters = trimmedQuery.length > 0 || filter !== "Todas";

  return (
    <div className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36 lg:pt-40">
      <SectionHeading
        eyebrow="Biblioteca"
        title={
          <>
            Todos os <span className="text-gradient">projetos</span>
          </>
        }
        lead="Busque por nome, tag ou categoria, abra o projeto para ler a descrição e copie o script quando estiver pronto. Tudo aberto, sem cadastro."
      />

      <Reveal delay={90} className="mt-9">
        <div className="panel p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <label htmlFor="busca-projetos" className="sr-only">
                Buscar projetos
              </label>
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
              />
              <input
                ref={searchRef}
                id="busca-projetos"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por nome, tag ou categoria"
                autoComplete="off"
                spellCheck={false}
                className="field"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    searchRef.current?.focus();
                  }}
                  aria-label="Limpar busca"
                  className="absolute top-1/2 right-3 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors duration-300 hover:bg-white/[0.06] hover:text-white"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <p
                aria-live="polite"
                className="font-mono text-[10.5px] tracking-[0.18em] text-slate-400 uppercase"
              >
                {results.length} de {projects.length} {projects.length === 1 ? "projeto" : "projetos"}
              </p>
              <button type="button" onClick={onPublish} className="btn-soft btn-sm">
                <Plus size={15} aria-hidden="true" />
                Publicar projeto
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoria">
            {FILTERS.map((item) => {
              const active = filter === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-all duration-300",
                    active
                      ? "border-cyan-300/40 bg-cyan-400/15 text-white shadow-[0_0_26px_-10px_rgba(34,211,238,0.9)]"
                      : "border-white/[0.08] bg-white/[0.02] text-slate-300/80 hover:border-cyan-300/25 hover:bg-white/[0.05] hover:text-white",
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      {error ? (
        <Reveal className="mt-6">
          <FormAlert>
            {error}{" "}
            <button
              type="button"
              onClick={() => void refresh()}
              className="font-semibold text-cyan-200 underline underline-offset-4 transition-colors duration-300 hover:text-white"
            >
              Tentar novamente
            </button>
          </FormAlert>
        </Reveal>
      ) : null}

      {results.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
          {results.map((project, index) => (
            <Reveal key={project.id} delay={(index % 3) * 70} className="h-full">
              <ProjectCard project={project} onOpen={onOpenProject} />
            </Reveal>
          ))}
        </div>
      ) : (
        <Reveal className="mt-8">
          <div className="panel flex flex-col items-center px-6 py-14 text-center">
            <span className="icon-tile h-12 w-12">
              <SearchX size={21} aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-display text-[1.4rem] font-semibold tracking-[-0.02em] text-white">
              Nenhum projeto encontrado
            </h2>
            <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-slate-400">
              Não encontramos resultados para{" "}
              <span className="text-slate-200">
                {trimmedQuery ? `“${trimmedQuery}”` : "sua busca"}
              </span>
              {filter !== "Todas" ? ` em ${filter}` : ""}. Tente outra palavra ou limpe os filtros.
            </p>
            <button type="button" onClick={clearFilters} className="btn-soft mt-6">
              Limpar busca e filtros
            </button>
          </div>
        </Reveal>
      )}

      <p className="mt-8 flex items-start gap-2.5 text-[12.5px] leading-relaxed text-slate-400">
        <Info size={15} aria-hidden="true" className="mt-1 flex-none text-cyan-300/70" />
        Os scripts são exibidos como texto para consulta e cópia. O Lola Hub não executa código no
        seu navegador.
        {hasActiveFilters ? (
          <span className="sr-only">Existem filtros ativos nesta busca.</span>
        ) : null}
      </p>
    </div>
  );
}

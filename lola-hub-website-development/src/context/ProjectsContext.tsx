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
import { projects as hubProjects, type Project } from "@/data/projects";
import { useAuth } from "@/context/AuthContext";
import { buildScriptFromLink, validateProjectForm } from "@/lib/validation";
import type { ValidatedProjectInput } from "@/lib/validation";
import type { PublishedRecord } from "@/services/types";
import {
  localCreateProject,
  localDeleteProject,
  localListProjects,
  localUpdateProject,
} from "@/services/localBackend";
import {
  supabaseCreateProject,
  supabaseDeleteProject,
  supabaseListProjects,
  supabaseUpdateProject,
} from "@/services/supabaseBackend";

type ProjectsContextValue = {
  /** Catálogo fixo do hub + projetos publicados pela comunidade. */
  allProjects: Project[];
  /** Somente os projetos publicados por usuários. */
  communityProjects: Project[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createProject: (input: ValidatedProjectInput) => Promise<void>;
  updateProject: (projectId: string, input: ValidatedProjectInput) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
};

const ProjectsContext = createContext<ProjectsContextValue | null>(null);

export function useProjects(): ProjectsContextValue {
  const context = useContext(ProjectsContext);
  if (!context) throw new Error("useProjects deve ser usado dentro de ProjectsProvider.");
  return context;
}

/** Converte um registro do banco no mesmo formato dos cards do hub. */
export function recordToProject(record: PublishedRecord): Project {
  const description = record.description.trim();
  const tagline =
    description.length > 140 ? `${description.slice(0, 137).trimEnd()}…` : description;

  return {
    id: record.id,
    title: record.title,
    category: record.category,
    tagline,
    description,
    cover: record.coverUrl ?? "",
    publishedAt: record.createdAt.slice(0, 10),
    version: "",
    script: buildScriptFromLink(record.linkUrl),
    highlights: [],
    requirements: [],
    tags: [],
    authorId: record.userId,
    authorName: record.authorName,
    authorUsername: record.authorUsername,
    authorAvatarUrl: record.authorAvatarUrl,
    url: record.linkUrl,
    isUserProject: true,
  };
}

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const { mode, user, initializing } = useAuth();
  const [records, setRecords] = useState<PublishedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const current = requestId.current + 1;
    requestId.current = current;
    setLoading(true);
    try {
      const loaded = mode === "supabase" ? await supabaseListProjects() : await localListProjects();
      if (requestId.current !== current) return;
      setRecords(loaded);
      setError(null);
    } catch (cause) {
      if (requestId.current !== current) return;
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível carregar os projetos da comunidade.",
      );
    } finally {
      if (requestId.current === current) setLoading(false);
    }
  }, [mode]);

  // Carrega ao abrir o site e quando a sessão muda (dados de autor atualizados).
  useEffect(() => {
    if (initializing) return;
    void refresh();
  }, [initializing, user?.id, refresh]);

  const createProject = useCallback(
    async (input: ValidatedProjectInput) => {
      if (!user) throw new Error("Entre na sua conta para publicar um projeto.");
      // Revalida no momento de salvar, sem confiar apenas no formulário.
      const revalidated = validateProjectForm({
        title: input.title,
        description: input.description,
        category: input.category,
        coverUrl: input.coverUrl ?? "",
        linkUrl: input.linkUrl,
      });
      if (!revalidated.input) throw new Error("Confira os dados do projeto antes de publicar.");

      if (mode === "supabase") await supabaseCreateProject(user, revalidated.input);
      else await localCreateProject(user, revalidated.input);
      await refresh();
    },
    [mode, refresh, user],
  );

  const updateProject = useCallback(
    async (projectId: string, input: ValidatedProjectInput) => {
      if (!user) throw new Error("Entre na sua conta para editar um projeto.");
      const revalidated = validateProjectForm({
        title: input.title,
        description: input.description,
        category: input.category,
        coverUrl: input.coverUrl ?? "",
        linkUrl: input.linkUrl,
      });
      if (!revalidated.input) throw new Error("Confira os dados do projeto antes de salvar.");

      if (mode === "supabase") {
        await supabaseUpdateProject(user, projectId, revalidated.input);
      } else {
        await localUpdateProject(user, projectId, revalidated.input);
      }
      await refresh();
    },
    [mode, refresh, user],
  );

  const deleteProject = useCallback(
    async (projectId: string) => {
      if (!user) throw new Error("Entre na sua conta para excluir um projeto.");
      if (mode === "supabase") await supabaseDeleteProject(user, projectId);
      else await localDeleteProject(user, projectId);
      await refresh();
    },
    [mode, refresh, user],
  );

  const communityProjects = useMemo(() => records.map(recordToProject), [records]);
  const allProjects = useMemo(
    () => [...hubProjects, ...communityProjects],
    [communityProjects],
  );

  const value = useMemo<ProjectsContextValue>(
    () => ({
      allProjects,
      communityProjects,
      loading,
      error,
      refresh,
      createProject,
      updateProject,
      deleteProject,
    }),
    [allProjects, communityProjects, loading, error, refresh, createProject, updateProject, deleteProject],
  );

  return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>;
}

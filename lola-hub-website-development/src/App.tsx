import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { AmbientBackground } from "@/components/Background";
import { ChristmasLayer } from "@/components/christmas/ChristmasLayer";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Footer } from "@/components/Footer";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Navbar } from "@/components/Navbar";
import { ProjectModal } from "@/components/ProjectModal";
import { ToastProvider, useToast } from "@/components/Toast";
import { UserAvatar } from "@/components/UserAvatar";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ChristmasProvider } from "@/context/ChristmasContext";
import { ProjectsProvider, useProjects } from "@/context/ProjectsContext";
import type { Project } from "@/data/projects";
import { useScrollLock } from "@/hooks/useScrollLock";
import { prefersReducedMotion } from "@/lib/motion";
import {
  isProtectedRoute,
  isSectionName,
  parseRoute,
  ROUTE_TITLES,
  routeHref,
  routePath,
  type AppRoute,
  type NavigateFn,
  type RouteName,
} from "@/lib/navigation";
import { About } from "@/pages/About";
import { Donations } from "@/pages/Donations";
import { Home } from "@/pages/Home";
import { Projects } from "@/pages/Projects";
import { DashboardPage } from "@/pages/account/DashboardPage";
import { EditProfilePage } from "@/pages/account/EditProfilePage";
import { MyProjectsPage } from "@/pages/account/MyProjectsPage";
import { PublishProjectPage } from "@/pages/account/PublishProjectPage";
import {
  ForgotPasswordPage,
  LoginPage,
  ResetPasswordPage,
  SignupPage,
} from "@/pages/auth/AuthPages";

/** Tempo mínimo de exibição da tela de carregamento (ms). */
const MIN_LOADING_TIME = 1600;
/** Rede de segurança: nunca deixa o carregamento preso (ms). */
const MAX_LOADING_TIME = 4200;

/**
 * O site original (Home, Projetos, Doações, Sobre) continua igual. Os novos
 * recursos — tema de Natal, contas, painel e publicação — entram como camadas
 * adicionais, com os provedores abaixo.
 */
export default function App() {
  return (
    <ToastProvider>
      <ChristmasProvider>
        <AuthProvider>
          <ProjectsProvider>
            <AppShell />
          </ProjectsProvider>
        </AuthProvider>
      </ChristmasProvider>
    </ToastProvider>
  );
}

function AppShell() {
  const [loading, setLoading] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.hash));
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const mainRef = useRef<HTMLElement>(null);

  const { notify } = useToast();
  const auth = useAuth();
  const { allProjects, deleteProject } = useProjects();

  useScrollLock(loading);

  /* --------------------------------------------------------- Loading screen */
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const minTime = reduce ? 400 : MIN_LOADING_TIME;
    const startedAt = performance.now();

    let finished = false;
    let exitTimer = 0;
    let revealTimer = 0;
    let resolveLoad: (() => void) | null = null;

    const onLoad = () => {
      resolveLoad?.();
    };

    const finish = () => {
      if (finished) return;
      finished = true;

      const wait = Math.max(0, minTime - (performance.now() - startedAt));
      exitTimer = window.setTimeout(() => {
        setLeaving(true);
        revealTimer = window.setTimeout(() => setLoading(false), reduce ? 60 : 700);
      }, wait);
    };

    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    const pageReady =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            resolveLoad = resolve;
            window.addEventListener("load", onLoad, { once: true });
          });

    const failsafe = window.setTimeout(finish, MAX_LOADING_TIME);

    Promise.all([fontsReady, pageReady]).then(finish).catch(finish);

    return () => {
      finished = true;
      window.clearTimeout(failsafe);
      window.clearTimeout(exitTimer);
      window.clearTimeout(revealTimer);
      window.removeEventListener("load", onLoad);
    };
  }, []);

  /* --------------------------------------------------- Rota por hash (SPA) */
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRoute(window.location.hash));
      setActiveProjectId(null);
      setPendingDelete(null);
    };

    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  /** Durante a recuperação de senha, a tela de redefinição tem prioridade. */
  const effectiveName: RouteName = auth.passwordRecovery ? "redefinir-senha" : route.name;

  useEffect(() => {
    document.title = ROUTE_TITLES[effectiveName];
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [effectiveName, route.params.editar]);

  useEffect(() => {
    if (!auth.passwordRecovery) return;
    if (window.location.hash === routeHref("redefinir-senha")) return;
    window.location.hash = routeHref("redefinir-senha");
  }, [auth.passwordRecovery]);

  const navigate = useCallback<NavigateFn>((name, params) => {
    const href = routeHref(name, params);
    setActiveProjectId(null);
    setPendingDelete(null);

    if (window.location.hash === href) {
      // Mesmo endereço: garante o estado e volta ao topo, como antes.
      setRoute(parseRoute(href));
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      return;
    }

    // O hashchange atualiza a rota: nenhuma recarga de página acontece.
    window.location.hash = href;
  }, []);

  /* Proteção de rotas: sem sessão, as páginas da conta levam ao login. */
  useEffect(() => {
    if (!isProtectedRoute(effectiveName)) return;
    if (auth.initializing || auth.user) return;
    navigate("entrar", { next: routePath(route) });
  }, [auth.initializing, auth.user, effectiveName, route, navigate]);

  const activeProject = activeProjectId
    ? (allProjects.find((project) => project.id === activeProjectId) ?? null)
    : null;

  const handleOpenProject = useCallback((project: Project) => {
    setActiveProjectId(project.id);
  }, []);

  const handleCloseProject = useCallback(() => {
    setActiveProjectId(null);
  }, []);

  const handleAccount = useCallback(() => {
    if (auth.user) navigate("painel");
    else navigate("entrar");
  }, [auth.user, navigate]);

  const handlePublishIntent = useCallback(() => {
    if (auth.user) navigate("publicar");
    else navigate("entrar", { next: "publicar" });
  }, [auth.user, navigate]);

  const handleEditProject = useCallback(
    (project: Project) => {
      setActiveProjectId(null);
      navigate("publicar", { editar: project.id });
    },
    [navigate],
  );

  const handleAskDelete = useCallback((project: Project) => {
    setPendingDelete(project);
  }, []);

  async function handleConfirmDelete() {
    if (!pendingDelete || deleteBusy) return;
    const id = pendingDelete.id;
    setDeleteBusy(true);
    try {
      await deleteProject(id);
      setPendingDelete(null);
      if (activeProjectId === id) setActiveProjectId(null);
      notify("Projeto excluído. Ele não aparece mais no catálogo público.", "success");
    } catch (cause) {
      notify(
        cause instanceof Error ? cause.message : "Não foi possível excluir o projeto.",
        "error",
      );
    } finally {
      setDeleteBusy(false);
    }
  }

  const showApp = !loading || leaving;

  function renderRoute() {
    switch (effectiveName) {
      case "inicio":
        return <Home onNavigate={navigate} onOpenProject={handleOpenProject} />;
      case "projetos":
        return <Projects onOpenProject={handleOpenProject} onPublish={handlePublishIntent} />;
      case "doacoes":
        return <Donations />;
      case "sobre":
        return <About onNavigate={navigate} />;
      case "entrar":
        if (auth.user && !auth.passwordRecovery) return <SignedInNotice onNavigate={navigate} />;
        return <LoginPage onNavigate={navigate} next={route.params.next} />;
      case "cadastro":
        if (auth.user && !auth.passwordRecovery) return <SignedInNotice onNavigate={navigate} />;
        return <SignupPage onNavigate={navigate} />;
      case "recuperar-senha":
        return <ForgotPasswordPage onNavigate={navigate} />;
      case "redefinir-senha":
        return <ResetPasswordPage onNavigate={navigate} />;
      case "painel":
      case "meus-projetos":
      case "publicar":
      case "editar-perfil": {
        if (auth.initializing || !auth.user) {
          return <SessionGate label="Verificando a sua sessão…" />;
        }
        if (effectiveName === "painel") return <DashboardPage onNavigate={navigate} />;
        if (effectiveName === "meus-projetos") return <MyProjectsPage />;
        if (effectiveName === "editar-perfil") return <EditProfilePage />;
        return (
          <PublishProjectPage
            key={route.params.editar ?? "novo"}
            editId={route.params.editar}
            onNavigate={navigate}
          />
        );
      }
      default:
        return null;
    }
  }

  const isOwner = Boolean(auth.user && activeProject && activeProject.authorId === auth.user.id);

  return (
    <>
      {loading ? <LoadingScreen leaving={leaving} /> : null}

      {showApp ? (
        <div className="relative flex min-h-screen flex-col">
          <AmbientBackground />
          <ChristmasLayer />

          <button
            type="button"
            className="skip-link"
            onClick={() => mainRef.current?.focus({ preventScroll: false })}
          >
            Pular para o conteúdo
          </button>

          <Navbar
            section={isSectionName(effectiveName) ? effectiveName : null}
            accountActive={!isSectionName(effectiveName)}
            onNavigate={navigate}
            onAccount={handleAccount}
          />

          <main id="conteudo" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
            <div
              key={`${effectiveName}:${route.params.editar ?? ""}:${route.params.next ?? ""}`}
              className="page-enter"
            >
              {renderRoute()}
            </div>
          </main>

          <Footer onNavigate={navigate} />

          {activeProject ? (
            <ProjectModal
              key={activeProject.id}
              project={activeProject}
              onClose={handleCloseProject}
              onEdit={isOwner ? () => handleEditProject(activeProject) : undefined}
              onDelete={isOwner ? () => handleAskDelete(activeProject) : undefined}
            />
          ) : null}

          {pendingDelete ? (
            <ConfirmDialog
              title="Excluir projeto?"
              description={`“${pendingDelete.title}” será removido do catálogo público do Lola Hub. Essa ação não pode ser desfeita.`}
              confirmLabel="Excluir projeto"
              busyLabel="Excluindo…"
              busy={deleteBusy}
              onConfirm={() => void handleConfirmDelete()}
              onCancel={() => {
                if (!deleteBusy) setPendingDelete(null);
              }}
            />
          ) : null}
        </div>
      ) : null}
    </>
  );
}

/* ------------------------------------------------------------------ auxiliares */

function SessionGate({ label }: { label: string }) {
  return (
    <div className="mx-auto flex max-w-6xl justify-center px-5 pt-36 pb-24 sm:px-8 sm:pt-44">
      <p
        role="status"
        className="glass inline-flex items-center gap-3 rounded-full px-5 py-3 text-[13px] text-slate-200"
      >
        <Loader2 size={16} aria-hidden="true" className="animate-spin text-cyan-300" />
        {label}
      </p>
    </div>
  );
}

/** Mostrado quando alguém já conectado abre os endereços de login ou cadastro. */
function SignedInNotice({ onNavigate }: { onNavigate: NavigateFn }) {
  const { user, signOut } = useAuth();
  const { notify } = useToast();
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  async function handleSignOut() {
    setBusy(true);
    try {
      await signOut();
      notify("Você saiu da sua conta.", "info");
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : "Não foi possível sair da conta.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pt-36 pb-24 sm:px-8 sm:pt-44">
      <div className="panel relative mx-auto flex max-w-md flex-col items-center overflow-hidden p-7 text-center sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-56 w-72 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(56,189,248,0.16),transparent_75%)]"
        />
        <UserAvatar
          name={user.displayName}
          src={user.avatarUrl}
          className="relative h-16 w-16 text-xl"
        />
        <h1 className="relative mt-4 font-display text-[1.5rem] leading-tight font-semibold tracking-[-0.025em] text-white">
          Você já está conectado
        </h1>
        <p className="relative mt-2 text-[13.5px] leading-relaxed text-slate-300/80">
          Sessão ativa como{" "}
          <span className="font-semibold text-white">@{user.username}</span>.
        </p>
        <div className="relative mt-6 flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate("painel")}
            className="btn-primary w-full"
          >
            Ir para o painel
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            disabled={busy}
            className="btn-ghost w-full"
          >
            {busy ? "Saindo…" : "Sair da conta"}
          </button>
        </div>
      </div>
    </div>
  );
}

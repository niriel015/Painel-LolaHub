export const SECTIONS = ["inicio", "projetos", "doacoes", "sobre"] as const;

export type Section = (typeof SECTIONS)[number];

export const SECTION_LABELS: Record<Section, string> = {
  inicio: "Início",
  projetos: "Projetos",
  doacoes: "Doações",
  sobre: "Sobre",
};

export const SECTION_TITLES: Record<Section, string> = {
  inicio: "Lola Hub — Projetos e scripts com curadoria",
  projetos: "Projetos · Lola Hub",
  doacoes: "Doações · Lola Hub",
  sobre: "Sobre o Lola Hub",
};

/* --------------------------------------------------------------------------
   Rotas da conta (adicionadas ao roteamento por hash já existente).
   As quatro seções originais continuam funcionando exatamente como antes.
-------------------------------------------------------------------------- */

export const AUTH_ROUTES = [
  "entrar",
  "cadastro",
  "recuperar-senha",
  "redefinir-senha",
] as const;

export const ACCOUNT_ROUTES = [
  ...AUTH_ROUTES,
  "painel",
  "meus-projetos",
  "publicar",
  "editar-perfil",
] as const;

export type AuthRoute = (typeof AUTH_ROUTES)[number];
export type AccountRoute = (typeof ACCOUNT_ROUTES)[number];

export const ROUTES = [...SECTIONS, ...ACCOUNT_ROUTES] as const;

export type RouteName = (typeof ROUTES)[number];

/** Rotas que exigem sessão ativa. */
export const PROTECTED_ROUTES = [
  "painel",
  "meus-projetos",
  "publicar",
  "editar-perfil",
] as const;

export type ProtectedRoute = (typeof PROTECTED_ROUTES)[number];

export const ROUTE_TITLES: Record<RouteName, string> = {
  ...SECTION_TITLES,
  entrar: "Entrar · Lola Hub",
  cadastro: "Criar conta · Lola Hub",
  "recuperar-senha": "Recuperar senha · Lola Hub",
  "redefinir-senha": "Redefinir senha · Lola Hub",
  painel: "Painel do usuário · Lola Hub",
  "meus-projetos": "Meus projetos · Lola Hub",
  publicar: "Publicar projeto · Lola Hub",
  "editar-perfil": "Editar perfil · Lola Hub",
};

export type AppRoute = {
  name: RouteName;
  params: Record<string, string>;
};

export function isSectionName(name: RouteName): name is Section {
  return (SECTIONS as readonly string[]).includes(name);
}

export function isProtectedRoute(name: RouteName): name is ProtectedRoute {
  return (PROTECTED_ROUTES as readonly string[]).includes(name);
}

/** Lê o hash atual (`#/rota?param=valor`) e devolve rota + parâmetros. */
export function parseRoute(hash: string): AppRoute {
  const raw = hash.replace(/^#/, "").replace(/^\/+/, "");
  const [pathPart = "", queryPart = ""] = raw.split("?");
  const name = pathPart.replace(/\/+$/, "").toLowerCase();

  const params: Record<string, string> = {};
  try {
    new URLSearchParams(queryPart).forEach((value, key) => {
      if (key.length <= 40 && value.length <= 200) params[key] = value;
    });
  } catch {
    // Query inválida: segue sem parâmetros.
  }

  if ((ROUTES as readonly string[]).includes(name)) {
    return { name: name as RouteName, params };
  }
  return { name: "inicio", params: {} };
}

/** Assinatura padrão de navegação usada pelas páginas. */
export type NavigateFn = (
  name: RouteName,
  params?: Record<string, string | undefined>,
) => void;

export function routeHref(name: RouteName, params?: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value) search.set(key, value);
    }
  }
  const query = search.toString();
  return `#/${name}${query ? `?${query}` : ""}`;
}

/** Caminho interno (sem o `#`) de uma rota, usado em redirecionamentos de login. */
export function routePath(route: AppRoute): string {
  const search = new URLSearchParams(route.params).toString();
  return `${route.name}${search ? `?${search}` : ""}`;
}

/** Resolve o valor do parâmetro `next` para uma rota protegida conhecida. */
export function safeNextRoute(next: string | null | undefined): AppRoute | null {
  if (!next || next.length > 200) return null;
  const [rawPath = "", rawQuery = ""] = next.split("?");
  const name = rawPath.replace(/^\/+/, "").toLowerCase();
  if (!(PROTECTED_ROUTES as readonly string[]).includes(name)) return null;

  const params: Record<string, string> = {};
  try {
    new URLSearchParams(rawQuery).forEach((value, key) => {
      // Só o parâmetro de edição é aceito no redirecionamento pós-login.
      if (key === "editar" && value.length > 0 && value.length <= 80) params[key] = value;
    });
  } catch {
    // Query inválida: segue sem parâmetros.
  }

  return { name: name as RouteName, params };
}

/** Lê a rota atual do hash. Qualquer valor desconhecido cai em "inicio". */
export function sectionFromHash(hash: string): Section {
  const route = parseRoute(hash);
  return isSectionName(route.name) ? route.name : "inicio";
}

export function sectionHref(section: Section): string {
  return `#/${section}`;
}

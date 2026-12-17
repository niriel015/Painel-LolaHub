import { createClient, type SupabaseClient, type User as SupabaseUser } from "@supabase/supabase-js";
import { CATEGORIES, type Category } from "@/data/projects";
import {
  normalizeEmail,
  normalizeUsername,
  sanitizeSingleLine,
  validateEmail,
  validatePassword,
  validateUsername,
} from "@/lib/validation";
import type { AppUser, ProfileInput, PublishedRecord } from "./types";
import type { ValidatedProjectInput } from "@/lib/validation";

/**
 * Integração com o Supabase (Auth + Postgres + Row Level Security).
 * O cliente só é criado quando as duas variáveis de ambiente existem:
 *   VITE_SUPABASE_URL       = https://SEU-PROJETO.supabase.co
 *   VITE_SUPABASE_ANON_KEY  = chave anon/publica do projeto
 * A chave service_role nunca deve ser usada no frontend.
 */

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

export const isSupabaseConfigured =
  supabaseUrl.startsWith("https://") && supabaseAnonKey.length > 20;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function requireClient(): SupabaseClient {
  if (!supabase) throw new Error("O Supabase não está configurado neste build.");
  return supabase;
}

/* ------------------------------------------------------------- erros */

type PossibleAuthError = { message?: string; code?: string; status?: number } | null | undefined;

/** Traduz erros do Supabase/Auth para mensagens claras, sem vazar detalhes internos. */
export function mapSupabaseError(
  error: unknown,
  fallback = "Não foi possível concluir a operação. Tente novamente.",
): Error {
  const raw = error as PossibleAuthError;
  const message = String(raw?.message ?? "").toLowerCase();
  const code = String(raw?.code ?? "");

  if (message.includes("invalid login credentials") || code === "invalid_credentials") {
    return new Error("E-mail, nome de usuário ou senha incorretos.");
  }
  if (message.includes("email not confirmed")) {
    return new Error("Confirme seu e-mail antes de entrar. Verifique a caixa de entrada.");
  }
  if (message.includes("user already registered") || message.includes("already been registered")) {
    return new Error("Já existe uma conta com este e-mail.");
  }
  if (
    message.includes("password should be") ||
    message.includes("weak password") ||
    message.includes("password is too short") ||
    code === "weak_password"
  ) {
    return new Error("A senha precisa ter pelo menos 8 caracteres, com letras e números.");
  }
  if (
    raw?.status === 429 ||
    code === "over_email_send_rate_limit" ||
    code === "over_request_rate_limit" ||
    message.includes("rate limit") ||
    message.includes("too many requests") ||
    message.includes("for security purposes")
  ) {
    return new Error("Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente.");
  }
  if (
    message.includes("failed to fetch") ||
    message.includes("networkerror") ||
    message.includes("network request failed")
  ) {
    return new Error("Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.");
  }
  if (
    message.includes("database error saving new user") ||
    message.includes("username_taken") ||
    message.includes("duplicate key") ||
    code === "23505" ||
    message.includes("profiles_username")
  ) {
    return new Error("Este nome de usuário ou e-mail já está em uso.");
  }
  if (code === "42501" || message.includes("row-level security")) {
    return new Error("Sua sessão não tem permissão para esta ação. Entre novamente.");
  }
  if (message.includes("invalid path") || message.includes("relation") || code === "42P01") {
    return new Error("O banco de dados ainda não foi configurado. Execute o arquivo supabase/schema.sql.");
  }
  return new Error(fallback);
}

/* ------------------------------------------------------------- sessão "lembrar" */

const REMEMBER_KEY = "lola-hub:remember";
const ACTIVE_KEY = "lola-hub:session-active";

/** Marca se a sessão deve sobreviver ao fechamento do navegador. */
export function markBrowserSession(persist: boolean): void {
  try {
    localStorage.setItem(REMEMBER_KEY, persist ? "1" : "0");
    sessionStorage.setItem(ACTIVE_KEY, "1");
  } catch {
    // Armazenamento indisponível: o Supabase ainda mantém a sessão em memória.
  }
}

export function clearBrowserRemember(): void {
  try {
    localStorage.removeItem(REMEMBER_KEY);
    sessionStorage.removeItem(ACTIVE_KEY);
  } catch {
    // Nada para limpar.
  }
}

/** Sessão persistida com "lembrar" desmarcado não deve abrir em uma nova aba. */
export function shouldDiscardPersistedSession(): boolean {
  try {
    return (
      localStorage.getItem(REMEMBER_KEY) === "0" &&
      sessionStorage.getItem(ACTIVE_KEY) !== "1"
    );
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------- perfil */

type ProfileRow = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
};

const PROFILE_COLUMNS = "id, username, display_name, avatar_url, bio, created_at";

function profileToUser(authUser: SupabaseUser, profile: ProfileRow): AppUser {
  return {
    id: authUser.id,
    email: authUser.email ?? "",
    username: profile.username,
    displayName: profile.display_name?.trim() || profile.username,
    avatarUrl: profile.avatar_url,
    bio: profile.bio,
    createdAt: profile.created_at || authUser.created_at,
  };
}

async function fetchProfile(authUser: SupabaseUser): Promise<AppUser> {
  const client = requireClient();
  const { data, error } = await client
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", authUser.id)
    .maybeSingle();

  if (error) throw mapSupabaseError(error, "Não foi possível carregar o seu perfil.");
  if (data) return profileToUser(authUser, data as ProfileRow);

  // O trigger do schema cria o perfil no cadastro. Se ele não existir,
  // tentamos criar agora a partir dos metadados da conta.
  const meta = (authUser.user_metadata ?? {}) as { username?: string; display_name?: string };
  const username = (meta.username ?? `usuario${authUser.id.replace(/-/g, "").slice(0, 8)}`)
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 20);
  const displayName = meta.display_name?.trim() || username;

  const { data: created, error: insertError } = await client
    .from("profiles")
    .insert({ id: authUser.id, username, display_name: displayName })
    .select(PROFILE_COLUMNS)
    .single();

  if (insertError || !created) {
    throw mapSupabaseError(insertError, "Não foi possível carregar o seu perfil.");
  }
  return profileToUser(authUser, created as ProfileRow);
}

async function usernameTaken(
  client: SupabaseClient,
  usernameLower: string,
  ignoreId?: string,
): Promise<boolean> {
  let query = client.from("profiles").select("id").eq("username", usernameLower).limit(1);
  if (ignoreId) query = query.neq("id", ignoreId);
  const { data, error } = await query;
  if (error) throw mapSupabaseError(error, "Não foi possível verificar o nome de usuário.");
  return (data?.length ?? 0) > 0;
}

/* ------------------------------------------------------------- autenticação */

export async function supabaseSignUp(input: {
  username: string;
  email: string;
  password: string;
}): Promise<{ user: AppUser | null; needsEmailConfirmation: boolean }> {
  const client = requireClient();

  const usernameError = validateUsername(input.username);
  if (usernameError) throw new Error(usernameError);
  const emailError = validateEmail(input.email);
  if (emailError) throw new Error(emailError);
  const passwordError = validatePassword(input.password);
  if (passwordError) throw new Error(passwordError);

  const username = normalizeUsername(input.username);
  const email = normalizeEmail(input.email);

  if (await usernameTaken(client, username)) {
    throw new Error("Este nome de usuário já está em uso. Escolha outro.");
  }

  // O retorno do link de confirmação deve manter a sessão.
  markBrowserSession(true);

  const { data, error } = await client.auth.signUp({
    email,
    password: input.password,
    options: { data: { username, display_name: sanitizeSingleLine(input.username) } },
  });
  if (error) throw mapSupabaseError(error, "Não foi possível criar a conta. Confira os dados e tente novamente.");

  if (!data.session || !data.user) {
    return { user: null, needsEmailConfirmation: true };
  }

  const profile = await fetchProfile(data.user);
  return { user: profile, needsEmailConfirmation: false };
}

export async function supabaseSignIn(
  identifier: string,
  password: string,
  remember: boolean,
): Promise<AppUser> {
  const client = requireClient();
  const value = sanitizeSingleLine(identifier);
  if (!value || !password) {
    throw new Error("Informe seu e-mail ou nome de usuário e a senha.");
  }

  let email = normalizeEmail(value);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    // Nome de usuário → e-mail, via função segura no banco.
    const { data, error } = await client.rpc("resolve_login_email", { p_identifier: value });
    if (error) throw mapSupabaseError(error, "Não foi possível concluir o login. Tente novamente.");
    if (!data) throw new Error("E-mail, nome de usuário ou senha incorretos.");
    email = String(data).toLowerCase();
  }

  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    throw mapSupabaseError(error, "E-mail, nome de usuário ou senha incorretos.");
  }

  markBrowserSession(remember);
  return fetchProfile(data.user);
}

export async function supabaseGetSessionUser(): Promise<AppUser | null> {
  const client = requireClient();
  if (shouldDiscardPersistedSession()) {
    await client.auth.signOut();
    return null;
  }

  const { data, error } = await client.auth.getSession();
  if (error) return null;
  const authUser = data.session?.user;
  if (!authUser) return null;

  try {
    return await fetchProfile(authUser);
  } catch {
    return null;
  }
}

export async function supabaseSignOut(): Promise<void> {
  const client = requireClient();
  try {
    await client.auth.signOut();
  } finally {
    clearBrowserRemember();
  }
}

export async function supabaseUpdateProfile(
  user: AppUser,
  input: ProfileInput,
): Promise<AppUser> {
  const client = requireClient();
  const { data, error } = await client
    .from("profiles")
    .update({
      display_name: input.displayName,
      avatar_url: input.avatarUrl,
      bio: input.bio,
    })
    .eq("id", user.id)
    .select(PROFILE_COLUMNS)
    .single();

  if (error || !data) throw mapSupabaseError(error, "Não foi possível salvar o perfil.");
  const row = data as ProfileRow;
  return {
    ...user,
    displayName: row.display_name?.trim() || row.username,
    avatarUrl: row.avatar_url,
    bio: row.bio,
    username: row.username,
  };
}

export async function supabaseRequestPasswordReset(identifier: string): Promise<void> {
  const client = requireClient();
  const value = sanitizeSingleLine(identifier);
  if (!value) throw new Error("Informe seu e-mail ou nome de usuário.");

  let email: string | null = null;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    email = normalizeEmail(value);
  } else {
    const { data, error } = await client.rpc("resolve_login_email", { p_identifier: value });
    if (!error && data) email = String(data).toLowerCase();
  }

  // Sempre respondemos igual para não revelar quais e-mails têm conta.
  if (!email) return;

  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}${window.location.pathname}`,
  });

  if (error) {
    const mapped = mapSupabaseError(error, "");
    const text = mapped.message.toLowerCase();
    if (
      text.includes("tentativas") ||
      text.includes("conectar ao servidor") ||
      text.includes("banco de dados")
    ) {
      throw mapped;
    }
  }
}

export async function supabaseUpdatePassword(newPassword: string): Promise<void> {
  const client = requireClient();
  const passwordError = validatePassword(newPassword);
  if (passwordError) throw new Error(passwordError);
  const { error } = await client.auth.updateUser({ password: newPassword });
  if (error) throw mapSupabaseError(error, "Não foi possível alterar a senha. Solicite um novo link e tente novamente.");
}

/* ------------------------------------------------------------- projetos */

type ProjectRow = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: string;
  cover_url: string | null;
  link_url: string;
  created_at: string;
  updated_at: string;
  profiles?: {
    username?: string | null;
    display_name?: string | null;
    avatar_url?: string | null;
  } | null;
};

const PROJECT_COLUMNS =
  "id, user_id, title, description, category, cover_url, link_url, created_at, updated_at, profiles(username, display_name, avatar_url)";

export async function supabaseListProjects(): Promise<PublishedRecord[]> {
  const client = requireClient();
  const { data, error } = await client
    .from("projects")
    .select(PROJECT_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) throw mapSupabaseError(error, "Não foi possível carregar os projetos da comunidade.");

  const rows = (data ?? []) as unknown as ProjectRow[];
  const records: PublishedRecord[] = [];

  for (const row of rows) {
    const category = row.category as Category;
    if (!(CATEGORIES as readonly string[]).includes(category)) continue;

    // O relacionamento é muitos-para-um (um autor por projeto). O PostgREST
    // devolve um objeto; aceitamos também um array de uma posição por segurança.
    const rawProfiles: unknown = (row as unknown as { profiles?: unknown }).profiles;
    const author = (Array.isArray(rawProfiles) ? rawProfiles[0] : rawProfiles) as
      | ProjectRow["profiles"]
      | undefined;
    records.push({
      id: row.id,
      userId: row.user_id,
      title: row.title,
      description: row.description,
      category,
      coverUrl: row.cover_url,
      linkUrl: row.link_url,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      authorUsername: author?.username?.trim() || "membro",
      authorName: author?.display_name?.trim() || author?.username?.trim() || "Membro do hub",
      authorAvatarUrl: author?.avatar_url ?? null,
    });
  }

  return records;
}

export async function supabaseCreateProject(
  user: AppUser,
  input: ValidatedProjectInput,
): Promise<void> {
  const client = requireClient();
  const { error } = await client.from("projects").insert({
    user_id: user.id,
    title: input.title,
    description: input.description,
    category: input.category,
    cover_url: input.coverUrl,
    link_url: input.linkUrl,
  });
  if (error) throw mapSupabaseError(error, "Não foi possível publicar o projeto. Tente novamente.");
}

export async function supabaseUpdateProject(
  user: AppUser,
  projectId: string,
  input: ValidatedProjectInput,
): Promise<void> {
  const client = requireClient();
  const { data, error } = await client
    .from("projects")
    .update({
      title: input.title,
      description: input.description,
      category: input.category,
      cover_url: input.coverUrl,
      link_url: input.linkUrl,
      updated_at: new Date().toISOString(),
    })
    .eq("id", projectId)
    .eq("user_id", user.id)
    .select("id");

  if (error) throw mapSupabaseError(error, "Não foi possível salvar as alterações.");
  if (!data || data.length === 0) {
    throw new Error("Projeto não encontrado ou você não tem permissão para editá-lo.");
  }
}

export async function supabaseDeleteProject(user: AppUser, projectId: string): Promise<void> {
  const client = requireClient();
  const { data, error } = await client
    .from("projects")
    .delete()
    .eq("id", projectId)
    .eq("user_id", user.id)
    .select("id");

  if (error) throw mapSupabaseError(error, "Não foi possível excluir o projeto.");
  if (!data || data.length === 0) {
    throw new Error("Projeto não encontrado ou você não tem permissão para excluí-lo.");
  }
}

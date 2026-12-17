import type { AppUser, ProfileInput, PublishedRecord } from "./types";
import type { ValidatedProjectInput } from "@/lib/validation";
import {
  normalizeEmail,
  normalizeUsername,
  sanitizeMultiline,
  sanitizeSingleLine,
  validateAvatarUrl,
  validateBio,
  validateDisplayName,
  validateEmail,
  validatePassword,
  validateUsername,
} from "@/lib/validation";

/**
 * Modo local — usado somente quando o Supabase não está configurado.
 *
 * As contas e os projetos ficam no IndexedDB deste navegador. As senhas nunca
 * são guardadas em texto: cada uma vira um hash PBKDF2-SHA256 com sal aleatório
 * (210 mil iterações). Ainda assim, este modo é uma prévia funcional para
 * rodar sem servidor: não há verificação no servidor, então para produção
 * (segurança de verdade, dados em vários dispositivos) use o Supabase.
 */

const DB_NAME = "lola-hub-local";
const DB_VERSION = 1;
const USERS = "users";
const PROJECTS = "projects";
const SESSION_KEY = "lola-hub:local-session";
const ITERATIONS = 210_000;

type UserRecord = AppUser & {
  usernameLower: string;
  emailLower: string;
  passwordHash: string;
  passwordSalt: string;
  passwordIterations: number;
};

type ProjectRecord = PublishedRecord;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(
      new Error("Este navegador não oferece armazenamento local (IndexedDB)."),
    );
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(USERS)) db.createObjectStore(USERS, { keyPath: "id" });
      if (!db.objectStoreNames.contains(PROJECTS)) {
        db.createObjectStore(PROJECTS, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(new Error("Não foi possível abrir o armazenamento local deste navegador."));
    };
  });

  return dbPromise;
}

async function getAll<T>(storeName: string): Promise<T[]> {
  const db = await openDatabase();
  return new Promise<T[]>((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const request = tx.objectStore(storeName).getAll();
    request.onsuccess = () => resolve(request.result as T[]);
    request.onerror = () => reject(new Error("Falha ao ler os dados locais."));
  });
}

async function put(storeName: string, value: unknown): Promise<void> {
  const db = await openDatabase();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(new Error("Falha ao salvar os dados locais."));
    tx.onabort = () => reject(new Error("Falha ao salvar os dados locais."));
  });
}

async function remove(storeName: string, key: string): Promise<void> {
  const db = await openDatabase();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(new Error("Falha ao excluir os dados locais."));
    tx.onabort = () => reject(new Error("Falha ao excluir os dados locais."));
  });
}

/* ------------------------------------------------------------- criptografia */

function requireCrypto(): Crypto {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi || !cryptoApi.subtle) {
    throw new Error(
      "A criptografia segura do navegador não está disponível. Acesse o site por HTTPS.",
    );
  }
  return cryptoApi;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

async function derivePassword(
  password: string,
  salt: Uint8Array,
  iterations: number,
): Promise<string> {
  const subtle = requireCrypto().subtle;
  const key = await subtle.importKey(
    "raw",
    new TextEncoder().encode(password.normalize("NFKC")),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt as unknown as BufferSource,
      iterations,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return bytesToBase64(new Uint8Array(bits));
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) {
    difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return difference === 0;
}

function randomId(): string {
  const cryptoApi = requireCrypto();
  if (typeof cryptoApi.randomUUID === "function") return cryptoApi.randomUUID();
  return Array.from(cryptoApi.getRandomValues(new Uint8Array(16)))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function toPublicUser(record: UserRecord): AppUser {
  return {
    id: record.id,
    email: record.email,
    username: record.username,
    displayName: record.displayName,
    avatarUrl: record.avatarUrl,
    bio: record.bio,
    createdAt: record.createdAt,
  };
}

/* ------------------------------------------------------------- sessão local */

function writeSession(userId: string, remember: boolean): void {
  const value = JSON.stringify({ userId });
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, value);
  } catch {
    throw new Error("Não foi possível manter a sessão neste navegador.");
  }
}

function readSession(): string | null {
  const read = (storage: Storage): string | null => {
    try {
      const raw = storage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { userId?: unknown };
      return typeof parsed.userId === "string" ? parsed.userId : null;
    } catch {
      return null;
    }
  };
  return read(sessionStorage) ?? read(localStorage);
}

function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Sem sessão para limpar.
  }
}

/* ------------------------------------------------------------- autenticação */

export async function localSignUp(input: {
  username: string;
  password: string;
  email: string;
}): Promise<AppUser> {
  const username = sanitizeSingleLine(input.username);
  const email = normalizeEmail(input.email);

  const usernameError = validateUsername(username);
  if (usernameError) throw new Error(usernameError);
  const emailError = validateEmail(email);
  if (emailError) throw new Error(emailError);
  const passwordError = validatePassword(input.password);
  if (passwordError) throw new Error(passwordError);

  const users = await getAll<UserRecord>(USERS);
  const usernameLower = normalizeUsername(username);
  const emailLower = normalizeEmail(email);

  if (users.some((user) => user.usernameLower === usernameLower)) {
    throw new Error("Este nome de usuário já está em uso. Escolha outro.");
  }
  if (users.some((user) => user.emailLower === emailLower)) {
    throw new Error("Já existe uma conta com este e-mail.");
  }

  const cryptoApi = requireCrypto();
  const salt = cryptoApi.getRandomValues(new Uint8Array(16));
  const now = new Date().toISOString();

  const record: UserRecord = {
    id: randomId(),
    email,
    // O identificador é sempre minúsculo (como no banco do Supabase); o nome
    // de exibição mantém a grafia digitada e pode ser alterado no perfil.
    username: normalizeUsername(username),
    displayName: username,
    avatarUrl: null,
    bio: null,
    createdAt: now,
    usernameLower,
    emailLower,
    passwordSalt: bytesToBase64(salt),
    passwordHash: await derivePassword(input.password, salt, ITERATIONS),
    passwordIterations: ITERATIONS,
  };

  await put(USERS, record);
  writeSession(record.id, true);
  return toPublicUser(record);
}

export async function localSignIn(
  identifier: string,
  password: string,
  remember: boolean,
): Promise<AppUser> {
  const key = sanitizeSingleLine(identifier).toLowerCase();
  if (!key || !password) {
    throw new Error("Informe seu e-mail ou nome de usuário e a senha.");
  }

  const users = await getAll<UserRecord>(USERS);
  const user = users.find(
    (item) => item.emailLower === key || item.usernameLower === key,
  );
  const failure = new Error("E-mail, nome de usuário ou senha incorretos.");
  if (!user) throw failure;

  const derived = await derivePassword(
    password,
    base64ToBytes(user.passwordSalt),
    user.passwordIterations,
  );
  if (!timingSafeEqual(derived, user.passwordHash)) throw failure;

  writeSession(user.id, remember);
  return toPublicUser(user);
}

export async function localGetSessionUser(): Promise<AppUser | null> {
  const userId = readSession();
  if (!userId) return null;
  const users = await getAll<UserRecord>(USERS);
  const user = users.find((item) => item.id === userId);
  if (!user) {
    clearSession();
    return null;
  }
  return toPublicUser(user);
}

export async function localSignOut(): Promise<void> {
  clearSession();
}

export async function localUpdateProfile(
  userId: string,
  input: ProfileInput,
): Promise<AppUser> {
  const users = await getAll<UserRecord>(USERS);
  const user = users.find((item) => item.id === userId);
  if (!user) throw new Error("Sua sessão expirou. Entre novamente.");

  const displayNameError = validateDisplayName(input.displayName);
  if (displayNameError) throw new Error(displayNameError);
  const bioError = validateBio(input.bio ?? "");
  if (bioError) throw new Error(bioError);
  const avatarError = validateAvatarUrl(input.avatarUrl ?? "");
  if (avatarError) throw new Error(avatarError);

  const displayName = sanitizeSingleLine(input.displayName);
  const bio = input.bio?.trim() ? sanitizeMultiline(input.bio) : null;
  const avatarUrl = input.avatarUrl?.trim() ? new URL(input.avatarUrl.trim()).toString() : null;

  const updated: UserRecord = { ...user, displayName, bio, avatarUrl };
  await put(USERS, updated);

  // Mantém os dados do autor nos projetos já publicados por esta pessoa.
  const records = await getAll<ProjectRecord>(PROJECTS);
  for (const record of records) {
    if (record.userId !== userId) continue;
    await put(PROJECTS, {
      ...record,
      authorName: updated.displayName,
      authorUsername: updated.username,
      authorAvatarUrl: updated.avatarUrl,
    });
  }

  return toPublicUser(updated);
}

function findAccount(users: UserRecord[], identifier: string): UserRecord | undefined {
  const key = sanitizeSingleLine(identifier).toLowerCase();
  return users.find((item) => item.emailLower === key || item.usernameLower === key);
}

function maskEmail(email: string): string {
  const [localPart = "", domain = ""] = email.split("@");
  const visible = localPart.slice(0, 1);
  const mask = "*".repeat(Math.max(1, Math.min(Math.max(localPart.length - 1, 1), 6)));
  return `${visible}${mask}@${domain}`;
}

/**
 * No modo local não existe envio de e-mail. A etapa 1 confirma que a conta
 * existe e devolve o e-mail mascarado; a etapa 2 redefine a senha nesta tela.
 */
export async function localRequestPasswordReset(
  identifier: string,
): Promise<{ hint: string }> {
  if (!sanitizeSingleLine(identifier)) {
    throw new Error("Informe seu e-mail ou nome de usuário.");
  }
  const users = await getAll<UserRecord>(USERS);
  const user = findAccount(users, identifier);
  if (!user) throw new Error("Não encontramos uma conta com esse e-mail ou nome de usuário.");
  return { hint: maskEmail(user.email) };
}

export async function localResetPassword(
  identifier: string,
  newPassword: string,
): Promise<void> {
  const passwordError = validatePassword(newPassword);
  if (passwordError) throw new Error(passwordError);

  const users = await getAll<UserRecord>(USERS);
  const user = findAccount(users, identifier);
  if (!user) throw new Error("Não encontramos uma conta com esse e-mail ou nome de usuário.");

  const salt = requireCrypto().getRandomValues(new Uint8Array(16));
  const updated: UserRecord = {
    ...user,
    passwordSalt: bytesToBase64(salt),
    passwordHash: await derivePassword(newPassword, salt, ITERATIONS),
    passwordIterations: ITERATIONS,
  };
  await put(USERS, updated);
  clearSession();
}

/* ------------------------------------------------------------- projetos */

export async function localListProjects(): Promise<PublishedRecord[]> {
  const records = await getAll<ProjectRecord>(PROJECTS);
  const users = await getAll<UserRecord>(USERS);

  return records
    .map((record) => {
      const author = users.find((user) => user.id === record.userId);
      return {
        ...record,
        authorUsername: author?.username ?? record.authorUsername,
        authorName: author?.displayName ?? record.authorName,
        authorAvatarUrl: author ? author.avatarUrl : record.authorAvatarUrl,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function localCreateProject(
  user: AppUser,
  input: ValidatedProjectInput,
): Promise<void> {
  const now = new Date().toISOString();
  const record: ProjectRecord = {
    id: randomId(),
    userId: user.id,
    title: input.title,
    description: input.description,
    category: input.category,
    coverUrl: input.coverUrl,
    linkUrl: input.linkUrl,
    createdAt: now,
    updatedAt: now,
    authorUsername: user.username,
    authorName: user.displayName,
    authorAvatarUrl: user.avatarUrl,
  };
  await put(PROJECTS, record);
}

export async function localUpdateProject(
  user: AppUser,
  projectId: string,
  input: ValidatedProjectInput,
): Promise<void> {
  const records = await getAll<ProjectRecord>(PROJECTS);
  const record = records.find((item) => item.id === projectId);
  if (!record) throw new Error("Projeto não encontrado. Ele pode ter sido excluído.");
  if (record.userId !== user.id) {
    throw new Error("Você só pode editar os seus próprios projetos.");
  }

  const updated: ProjectRecord = {
    ...record,
    title: input.title,
    description: input.description,
    category: input.category,
    coverUrl: input.coverUrl,
    linkUrl: input.linkUrl,
    updatedAt: new Date().toISOString(),
  };
  await put(PROJECTS, updated);
}

export async function localDeleteProject(user: AppUser, projectId: string): Promise<void> {
  const records = await getAll<ProjectRecord>(PROJECTS);
  const record = records.find((item) => item.id === projectId);
  if (!record) throw new Error("Projeto não encontrado. Ele pode ter sido excluído.");
  if (record.userId !== user.id) {
    throw new Error("Você só pode excluir os seus próprios projetos.");
  }
  await remove(PROJECTS, record.id);
}

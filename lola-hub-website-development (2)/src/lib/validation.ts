import { CATEGORIES, type Category } from "@/data/projects";

/**
 * Validação compartilhada entre o formulário e os serviços de dados.
 * Nada aqui confia no conteúdo digitado: os mesmos limites são conferidos
 * novamente ao salvar (e também no banco, quando o Supabase está ativo).
 */

export const LIMITS = {
  usernameMin: 3,
  usernameMax: 20,
  passwordMin: 8,
  passwordMax: 72,
  displayNameMin: 2,
  displayNameMax: 40,
  bioMax: 160,
  titleMin: 3,
  titleMax: 70,
  descriptionMin: 10,
  descriptionMax: 800,
  urlMax: 600,
} as const;

export type FieldErrorMap = Record<string, string>;

const USERNAME_RE = /^[A-Za-z0-9._-]{3,20}$/;
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]+\.[A-Za-z]{2,}$/;

/* ------------------------------------------------------------- normalização */

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

export function sanitizeSingleLine(value: string): string {
  return value
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeMultiline(value: string): string {
  return value
    .replace(/\r\n/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/* ------------------------------------------------------------- conta */

export function validateUsername(value: string): string | null {
  const username = value.trim();
  if (!username) return "Informe um nome de usuário.";
  if (!USERNAME_RE.test(username)) {
    return "Use de 3 a 20 caracteres: letras, números, ponto, hífen ou sublinhado.";
  }
  return null;
}

export function validateEmail(value: string): string | null {
  const email = normalizeEmail(value);
  if (!email) return "Informe seu e-mail.";
  if (email.length > 254 || !EMAIL_RE.test(email)) return "Digite um e-mail válido, como nome@dominio.com.";
  return null;
}

export function validatePassword(value: string): string | null {
  if (!value) return "Informe uma senha.";
  if (value.length < LIMITS.passwordMin) return "A senha precisa ter pelo menos 8 caracteres.";
  if (value.length > LIMITS.passwordMax) return "A senha pode ter, no máximo, 72 caracteres.";
  if (/\s/.test(value)) return "A senha não pode conter espaços.";
  if (!/[A-Za-zÀ-ÿ]/.test(value) || !/\d/.test(value)) {
    return "A senha precisa ter pelo menos uma letra e um número.";
  }
  return null;
}

export function validateDisplayName(value: string): string | null {
  const name = sanitizeSingleLine(value);
  if (!name) return "Informe um nome de exibição.";
  if (name.length < LIMITS.displayNameMin) return "O nome de exibição precisa ter pelo menos 2 caracteres.";
  if (name.length > LIMITS.displayNameMax) return "O nome de exibição pode ter, no máximo, 40 caracteres.";
  if (/[<>]/.test(name)) return "Caracteres como < e > não são permitidos no nome.";
  return null;
}

export function validateBio(value: string): string | null {
  const bio = sanitizeMultiline(value);
  if (bio.length > LIMITS.bioMax) return "A biografia pode ter, no máximo, 160 caracteres.";
  if (/[<>]/.test(bio)) return "Caracteres como < e > não são permitidos na biografia.";
  return null;
}

/* ------------------------------------------------------------- links */

const BLOCKED_HOST_SUFFIXES = [".localhost", ".local", ".internal", ".home.arpa", ".lan"];

function isPrivateHost(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host) return true;
  if (host === "localhost" || BLOCKED_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))) return true;

  if (host.includes(":")) {
    if (host === "::1" || host === "::") return true;
    if (host.startsWith("fe80:") || host.startsWith("fc") || host.startsWith("fd")) return true;
    return false;
  }

  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const octets = ipv4.slice(1, 5).map(Number);
    if (octets.some((octet) => octet > 255)) return true;
    const [a, b] = octets;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  return false;
}

/**
 * Aceita somente HTTPS, com domínio público, sem credenciais embutidas e
 * dentro do limite de tamanho. Bloqueia localhost, faixas privadas e
 * esquemas como javascript:, data:, file: e http:.
 */
export function validateHttpsUrl(value: string, label: string): string | null {
  const raw = value.trim();
  if (!raw) return `${label} é obrigatório.`;
  if (raw.length > LIMITS.urlMax) return `${label} é longo demais (máximo de ${LIMITS.urlMax} caracteres).`;
  if (/\s/.test(raw)) return `${label} não pode conter espaços.`;

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return `${label} não parece um endereço válido.`;
  }

  if (url.protocol !== "https:") return `${label} precisa começar com https://.`;
  if (url.username || url.password) return `${label} não pode conter usuário ou senha.`;

  const host = url.hostname.toLowerCase();
  if (!host || (!host.includes(".") && !host.startsWith("["))) {
    return `${label} precisa apontar para um domínio público.`;
  }
  if (isPrivateHost(host)) return `${label} precisa apontar para um endereço público.`;

  return null;
}

export function normalizeHttpsUrl(value: string): string {
  return new URL(value.trim()).toString();
}

export function validateProjectLink(value: string): string | null {
  if (!value.trim()) return "Informe o link do projeto ou script.";
  return validateHttpsUrl(value, "O link do projeto");
}

export function validateCoverUrl(value: string): string | null {
  if (!value.trim()) return null;
  return validateHttpsUrl(value, "O link da imagem de capa");
}

export function validateAvatarUrl(value: string): string | null {
  if (!value.trim()) return null;
  return validateHttpsUrl(value, "O link da foto de perfil");
}

/** Monta a linha Lua a partir do link validado. O texto nunca é executado aqui. */
export function buildScriptFromLink(link: string): string {
  return `loadstring(game:HttpGet(${JSON.stringify(link)}))()`;
}

/* ------------------------------------------------------------- projetos */

export type ProjectFormValues = {
  title: string;
  description: string;
  category: string;
  coverUrl: string;
  linkUrl: string;
};

export type ValidatedProjectInput = {
  title: string;
  description: string;
  category: Category;
  coverUrl: string | null;
  linkUrl: string;
};

const UNSAFE_DESCRIPTION = /<\s*\/?\s*(script|iframe|object|embed|svg|form)\b|javascript\s*:/i;

export function validateProjectTitle(value: string): string | null {
  const title = sanitizeSingleLine(value);
  if (!title) return "Informe o nome do projeto.";
  if (title.length < LIMITS.titleMin) return "O nome do projeto precisa ter pelo menos 3 caracteres.";
  if (title.length > LIMITS.titleMax) return "O nome do projeto pode ter, no máximo, 70 caracteres.";
  if (/[<>]/.test(title)) return "Caracteres como < e > não são permitidos no nome.";
  return null;
}

export function validateProjectDescription(value: string): string | null {
  const description = sanitizeMultiline(value);
  if (!description) return "Descreva o seu projeto.";
  if (description.length < LIMITS.descriptionMin) {
    return "A descrição precisa ter pelo menos 10 caracteres.";
  }
  if (description.length > LIMITS.descriptionMax) {
    return "A descrição pode ter, no máximo, 800 caracteres.";
  }
  if (UNSAFE_DESCRIPTION.test(description)) {
    return "A descrição contém trechos de marcação ou script que não são permitidos.";
  }
  return null;
}

export function validateCategory(value: string): string | null {
  if (!(CATEGORIES as readonly string[]).includes(value)) return "Selecione uma categoria válida.";
  return null;
}

/**
 * Valida o formulário de publicação e devolve o objeto pronto para salvar.
 * Retorna `input: null` quando existe algum erro.
 */
export function validateProjectForm(values: ProjectFormValues): {
  errors: FieldErrorMap;
  input: ValidatedProjectInput | null;
} {
  const errors: FieldErrorMap = {};

  const titleError = validateProjectTitle(values.title);
  if (titleError) errors.title = titleError;

  const descriptionError = validateProjectDescription(values.description);
  if (descriptionError) errors.description = descriptionError;

  const categoryError = validateCategory(values.category);
  if (categoryError) errors.category = categoryError;

  const coverError = validateCoverUrl(values.coverUrl);
  if (coverError) errors.coverUrl = coverError;

  const linkError = validateProjectLink(values.linkUrl);
  if (linkError) errors.linkUrl = linkError;

  if (Object.keys(errors).length > 0) return { errors, input: null };

  return {
    errors,
    input: {
      title: sanitizeSingleLine(values.title),
      description: sanitizeMultiline(values.description),
      category: values.category as Category,
      coverUrl: values.coverUrl.trim() ? normalizeHttpsUrl(values.coverUrl) : null,
      linkUrl: normalizeHttpsUrl(values.linkUrl),
    },
  };
}

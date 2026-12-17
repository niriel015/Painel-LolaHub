import type { Category } from "@/data/projects";

/** Usuário exposto para a interface (nunca inclui senha ou hash). */
export type AppUser = {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  createdAt: string;
};

export type AuthMode = "local" | "supabase";

export type ProfileInput = {
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
};

/** Projeto salvo no banco (com os dados do autor já resolvidos). */
export type PublishedRecord = {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: Category;
  coverUrl: string | null;
  linkUrl: string;
  createdAt: string;
  updatedAt: string;
  authorUsername: string;
  authorName: string;
  authorAvatarUrl: string | null;
};

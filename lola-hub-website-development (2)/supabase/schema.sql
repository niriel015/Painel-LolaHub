-- ============================================================================
-- Lola Hub · banco de dados do Supabase (Postgres + Auth + Row Level Security)
--
-- Como aplicar:
--   1. Crie um projeto em https://supabase.com (região mais próxima).
--   2. Abra "SQL Editor", cole este arquivo inteiro e clique em "Run".
--   3. Em "Project Settings > API", copie a URL do projeto e a chave anon/public.
--   4. Crie um arquivo .env.local na raiz do site com:
--        VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
--        VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_PUBLICA
--   5. Em "Authentication > URL Configuration", defina a "Site URL" com o
--      endereço público do site e adicione-o em "Redirect URLs".
--   6. Gere o site novamente com "npm run build".
--
-- Segurança:
--   * As senhas são guardadas e criptografadas pelo Supabase Auth (GoTrue);
--     este esquema nunca vê nem armazena senhas em texto.
--   * O Row Level Security (RLS) fica ativo nas duas tabelas. Qualquer pessoa
--     pode LER projetos e perfis; só o dono pode criar, editar ou excluir os
--     próprios projetos (auth.uid() = user_id).
--   * O site usa somente a chave anon/public. A chave service_role nunca deve
--     ser colocada no frontend.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 0) Utilitário: atualizar a coluna updated_at
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1) Perfis (um por usuário do Auth)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9._-]{3,20}$'),
  constraint profiles_display_name_len check (
    display_name is null or char_length(display_name) between 2 and 40
  ),
  constraint profiles_bio_len check (bio is null or char_length(bio) <= 160),
  constraint profiles_avatar_url check (
    avatar_url is null
    or (avatar_url ~ '^https://' and char_length(avatar_url) <= 600)
  )
);

create unique index if not exists profiles_username_unique
  on public.profiles (lower(username));

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2) Projetos publicados (o link vira um card no catálogo)
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text not null,
  category text not null,
  cover_url text,
  link_url text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_title_len check (char_length(title) between 3 and 70),
  constraint projects_description_len check (char_length(description) between 10 and 800),
  constraint projects_category_valid check (
    category in ('Carregadores', 'Interface', 'Desempenho', 'Mundo', 'Framework', 'Automação')
  ),
  constraint projects_cover_url check (
    cover_url is null
    or (cover_url ~ '^https://' and char_length(cover_url) <= 600)
  ),
  constraint projects_link_url check (
    link_url ~ '^https://' and char_length(link_url) <= 600
  )
);

create index if not exists projects_created_at_idx on public.projects (created_at desc);
create index if not exists projects_user_id_idx on public.projects (user_id);

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- O dono de um projeto não pode ser trocado por UPDATE.
create or replace function public.prevent_project_owner_change()
returns trigger
language plpgsql
as $$
begin
  if new.user_id <> old.user_id then
    raise exception 'project_owner_immutable';
  end if;
  return new;
end;
$$;

drop trigger if exists projects_owner_immutable on public.projects;
create trigger projects_owner_immutable
  before update on public.projects
  for each row execute function public.prevent_project_owner_change();

-- ----------------------------------------------------------------------------
-- 3) Criação automática do perfil quando uma conta é cadastrada
--    O username vem de raw_user_meta_data.username (enviado pelo site).
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text;
  v_display text;
begin
  v_username := lower(coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
    'usuario' || substr(replace(new.id::text, '-', ''), 1, 8)
  ));
  v_display := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    v_username
  );

  insert into public.profiles (id, username, display_name)
  values (new.id, v_username, v_display);

  return new;
exception
  when unique_violation then
    -- Nome de usuário já usado: aborta o cadastro (o erro chega ao site).
    raise exception 'username_taken' using errcode = '23505';
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 4) Permitir entrar com nome de usuário
--    O Supabase Auth aceita e-mail + senha; esta função resolve o e-mail de um
--    username exato para o formulário de login. Uso: rpc('resolve_login_email').
-- ----------------------------------------------------------------------------
create or replace function public.resolve_login_email(p_identifier text)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select u.email
  from auth.users u
  join public.profiles p on p.id = u.id
  where lower(p.username) = lower(trim(p_identifier))
  limit 1;
$$;

revoke all on function public.resolve_login_email(text) from public;
grant execute on function public.resolve_login_email(text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5) Row Level Security
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.projects enable row level security;

-- Perfis: leitura pública (username, nome e foto aparecem nos cards);
-- cada pessoa só insere/edita o próprio perfil.
drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all"
  on public.profiles for select
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Projetos: leitura pública; escrita somente pelo dono.
drop policy if exists "projects_select_all" on public.projects;
create policy "projects_select_all"
  on public.projects for select
  using (true);

drop policy if exists "projects_insert_own" on public.projects;
create policy "projects_insert_own"
  on public.projects for insert
  with check (auth.uid() = user_id);

drop policy if exists "projects_update_own" on public.projects;
create policy "projects_update_own"
  on public.projects for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "projects_delete_own" on public.projects;
create policy "projects_delete_own"
  on public.projects for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 6) Permissões (o RLS continua sendo quem decide o que cada papel pode fazer)
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.projects to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.projects to authenticated;

-- ----------------------------------------------------------------------------
-- 7) Contas que já existiam antes deste esquema recebem um perfil
-- ----------------------------------------------------------------------------
insert into public.profiles (id, username, display_name)
select
  u.id,
  lower(coalesce(
    nullif(trim(u.raw_user_meta_data ->> 'username'), ''),
    'usuario' || substr(replace(u.id::text, '-', ''), 1, 8)
  )),
  coalesce(
    nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''),
    'Membro do hub'
  )
from auth.users u
on conflict do nothing;

-- ----------------------------------------------------------------------------
-- 8) Avisa o PostgREST para recarregar o cache do esquema
-- ----------------------------------------------------------------------------
notify pgrst, 'reload schema';

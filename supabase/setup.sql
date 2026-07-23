-- ============================================================================
-- GGSistemas — Estrutura do banco (Supabase)
-- Rode este arquivo inteiro no SQL Editor do painel do Supabase.
--
-- Cria uma tabela única, site_content, onde ficam:
--   • textos editados     → key = 'txt:heroSubtitle'
--   • imagens trocadas    → key = 'img:fotoPerfil'   (data URL)
--   • listas em JSON      → key = 'json:_projects'
--
-- Leitura: liberada para todos (é o conteúdo público do site).
-- Escrita: SOMENTE o usuário admin autenticado. Nem "qualquer pessoa
--          logada" consegue — a regra confere o auth.uid() exato.
-- ============================================================================

-- ---------- 1. Tabela ----------
create table if not exists public.site_content (
  key        text primary key,
  html       text not null,
  updated_at timestamptz not null default now()
);

-- Mantém updated_at sempre correto
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

alter function public.set_updated_at() set search_path = '';

drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at
  before update on public.site_content
  for each row execute function public.set_updated_at();


-- ---------- 2. Limites de tamanho ----------
-- Mesmo que alguém fale direto com a API, o banco recusa abuso.
alter table public.site_content drop constraint if exists content_key_len;
alter table public.site_content add  constraint content_key_len
  check (char_length(key) <= 120);

alter table public.site_content drop constraint if exists content_html_len;
alter table public.site_content add  constraint content_html_len
  check (char_length(html) <= 2000000);   -- 2 MB: cabe uma imagem em data URL


-- ---------- 3. Row Level Security ----------
alter table public.site_content enable row level security;

-- Leitura pública: qualquer visitante precisa ver o conteúdo do site
drop policy if exists "content_select_publico" on public.site_content;
create policy "content_select_publico"
  on public.site_content for select
  to anon, authenticated
  using (true);

-- ============================================================================
-- ATENÇÃO: troque o UUID abaixo pelo UID do seu usuário admin
-- (Authentication → Users → copie o "User UID"), nas TRÊS políticas.
-- É o mesmo valor que vai em `adminUid` no supabase-config.js.
-- ============================================================================

drop policy if exists "content_insert_admin" on public.site_content;
create policy "content_insert_admin"
  on public.site_content for insert
  to authenticated
  with check ((select auth.uid()) = 'f797ed44-1611-4092-a084-17e6c0deb8c8'::uuid);

drop policy if exists "content_update_admin" on public.site_content;
create policy "content_update_admin"
  on public.site_content for update
  to authenticated
  using      ((select auth.uid()) = 'f797ed44-1611-4092-a084-17e6c0deb8c8'::uuid)
  with check ((select auth.uid()) = 'f797ed44-1611-4092-a084-17e6c0deb8c8'::uuid);

drop policy if exists "content_delete_admin" on public.site_content;
create policy "content_delete_admin"
  on public.site_content for delete
  to authenticated
  using ((select auth.uid()) = 'f797ed44-1611-4092-a084-17e6c0deb8c8'::uuid);

-- =====================================================================
-- ADVANCED STYLE — estrutura do banco (Supabase)
-- Desenvolvido por RL DEV · Soluções tecnológicas
-- Como usar: Supabase > SQL Editor > New query > cole este arquivo > Run.
-- Pode ser executado mais de uma vez sem perder dados.
-- Depois rode o arquivo seed.sql (produtos iniciais).
-- =====================================================================

-- ---------- Perfis (1 por usuário cadastrado) ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users on delete cascade,
  email       text,
  full_name   text,
  phone       text,
  instagram   text,
  city        text,
  role        text not null default 'cliente' check (role in ('cliente','dono')),
  created_at  timestamptz not null default now()
);

-- Verdadeiro quando quem está logado é o dono da loja
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'dono');
$$;

-- Cria o perfil automaticamente no cadastro
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Produtos ----------
create table if not exists public.products (
  id           text primary key,                       -- usado no link produto.html?id=...
  brand        text not null,
  name         text not null,
  category     text not null check (category in ('tenis','roupas','bones','kits')),
  price        numeric(10,2),                          -- null = "Sob consulta"
  old_price    numeric(10,2),                          -- preço "de" (riscado)
  sizes        text[] not null default '{}',
  badge        text,
  description  text not null default '',
  ig_url       text,
  images       text[] not null default '{}',           -- 1ª foto = capa
  status       text not null default 'disponivel' check (status in ('disponivel','reservado','vendido')),
  visible      boolean not null default true,
  sort_order   integer not null default 0,              -- menor aparece primeiro
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- ---------- Promoções ----------
create table if not exists public.promotions (
  id           bigint generated always as identity primary key,
  title        text not null,                          -- aparece na faixa do topo
  percent      numeric(5,2) not null check (percent > 0 and percent < 90),
  category     text check (category in ('tenis','roupas','bones','kits')),  -- null = todas
  product_ids  text[] not null default '{}',           -- vazio = vale pela categoria
  starts_at    timestamptz,
  ends_at      timestamptz,
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);

-- ---------- Lista de interesse do cliente ----------
create table if not exists public.wishlist_items (
  user_id     uuid not null references auth.users on delete cascade,
  product_id  text not null references public.products on delete cascade,
  size        text not null default '',
  created_at  timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ---------- Pedidos de interesse (lista enviada pelo Instagram) ----------
create table if not exists public.inquiries (
  id          bigint generated always as identity primary key,
  user_id     uuid references auth.users on delete set null,
  items       jsonb not null default '[]',
  status      text not null default 'novo' check (status in ('novo','respondido','vendido','cancelado')),
  created_at  timestamptz not null default now()
);

-- =====================================================================
-- Segurança (Row Level Security)
-- =====================================================================
alter table public.profiles       enable row level security;
alter table public.products       enable row level security;
alter table public.promotions     enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.inquiries      enable row level security;

-- Perfis: cada um vê o seu; o dono vê todos. Cliente só edita dados básicos (nunca o "role").
drop policy if exists "perfil: ler" on public.profiles;
create policy "perfil: ler" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "perfil: editar o próprio" on public.profiles;
create policy "perfil: editar o próprio" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone, instagram, city) on public.profiles to authenticated;

-- Produtos: todos veem os visíveis; só o dono cria/edita/apaga.
drop policy if exists "produtos: ler" on public.products;
create policy "produtos: ler" on public.products for select using (visible or public.is_admin());
drop policy if exists "produtos: dono" on public.products;
create policy "produtos: dono" on public.products for all using (public.is_admin()) with check (public.is_admin());

-- Promoções: todos leem; só o dono altera.
drop policy if exists "promo: ler" on public.promotions;
create policy "promo: ler" on public.promotions for select using (true);
drop policy if exists "promo: dono" on public.promotions;
create policy "promo: dono" on public.promotions for all using (public.is_admin()) with check (public.is_admin());

-- Lista: cada cliente só mexe na sua.
drop policy if exists "lista: própria" on public.wishlist_items;
create policy "lista: própria" on public.wishlist_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Pedidos: cliente cria e vê os seus; dono vê e atualiza todos.
drop policy if exists "pedidos: criar" on public.inquiries;
create policy "pedidos: criar" on public.inquiries for insert with check (user_id = auth.uid());
drop policy if exists "pedidos: ler" on public.inquiries;
create policy "pedidos: ler" on public.inquiries for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "pedidos: dono atualiza" on public.inquiries;
create policy "pedidos: dono atualiza" on public.inquiries for update using (public.is_admin()) with check (public.is_admin());

-- =====================================================================
-- Fotos (Storage): pasta pública "produtos"; só o dono envia/apaga.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produtos', 'produtos', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "fotos: dono envia" on storage.objects;
create policy "fotos: dono envia" on storage.objects for insert to authenticated
  with check (bucket_id = 'produtos' and public.is_admin());
drop policy if exists "fotos: dono altera" on storage.objects;
create policy "fotos: dono altera" on storage.objects for update to authenticated
  using (bucket_id = 'produtos' and public.is_admin());
drop policy if exists "fotos: dono apaga" on storage.objects;
create policy "fotos: dono apaga" on storage.objects for delete to authenticated
  using (bucket_id = 'produtos' and public.is_admin());

-- =====================================================================
-- Depois que o dono criar a conta dele pelo site (página "Minha conta"),
-- rode a linha abaixo trocando o e-mail para liberar o painel do dono:
--
--   update public.profiles set role = 'dono' where email = 'email-do-dono@exemplo.com';
-- =====================================================================

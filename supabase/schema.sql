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

-- Endereço do cliente (preenchido pelo CEP na página "Minha conta")
alter table public.profiles add column if not exists cep         text;
alter table public.profiles add column if not exists street      text;
alter table public.profiles add column if not exists number      text;
alter table public.profiles add column if not exists complement  text;
alter table public.profiles add column if not exists district    text;
alter table public.profiles add column if not exists state       text;

-- Verdadeiro quando quem está logado é o dono da loja
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'dono');
$$;

-- Cria o perfil automaticamente no cadastro
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''), nullif(new.raw_user_meta_data->>'phone', ''))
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
grant update (full_name, phone, instagram, city, cep, street, number, complement, district, state) on public.profiles to authenticated;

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
-- O dono lê as listas só para os relatórios (peças mais salvas)
drop policy if exists "lista: dono lê" on public.wishlist_items;
create policy "lista: dono lê" on public.wishlist_items for select using (public.is_admin());

-- Pedidos: cliente cria e vê os seus; dono vê e atualiza todos.
drop policy if exists "pedidos: criar" on public.inquiries;
create policy "pedidos: criar" on public.inquiries for insert with check (user_id = auth.uid());
drop policy if exists "pedidos: ler" on public.inquiries;
create policy "pedidos: ler" on public.inquiries for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "pedidos: dono atualiza" on public.inquiries;
create policy "pedidos: dono atualiza" on public.inquiries for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "pedidos: dono apaga" on public.inquiries;
create policy "pedidos: dono apaga" on public.inquiries for delete using (public.is_admin());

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
-- Melhorias v2: condição, medidas, disponibilidade, drops, ajustes,
-- Lista VIP, encomendas e depoimentos
-- =====================================================================

-- ---------- Novos campos dos produtos ----------
alter table public.products add column if not exists condition     text;                        -- ds | como-novo | excelente | muito-bom | bom
alter table public.products add column if not exists included      text[] not null default '{}'; -- caixa original, nota, etiquetas...
alter table public.products add column if not exists availability  text not null default 'pronta';  -- pronta | encomenda
alter table public.products add column if not exists lead_time     text;                        -- prazo da encomenda (ex.: 15 a 20 dias)
alter table public.products add column if not exists measurements  jsonb;                       -- tabela de medidas editada (null = automática)
alter table public.products add column if not exists release_at    timestamptz;                 -- data/hora do drop
alter table public.products add column if not exists early_access  boolean not null default false; -- clientes cadastrados compram antes

do $$ begin
  alter table public.products add constraint products_condition_chk
    check (condition is null or condition in ('ds','como-novo','excelente','muito-bom','bom'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.products add constraint products_availability_chk check (availability in ('pronta','encomenda'));
exception when duplicate_object then null; end $$;

alter table public.inquiries add column if not exists channel text not null default 'instagram'; -- instagram | whatsapp

-- ---------- Ajustes da loja (uma linha só) ----------
create table if not exists public.site_settings (
  id                  int primary key default 1 check (id = 1),
  whatsapp            text,                          -- só números, com DDI e DDD: 5511999999999
  pix_discount        numeric(5,2) not null default 0 check (pix_discount >= 0 and pix_discount < 50),
  installments        int not null default 10 check (installments between 1 and 24),
  early_access_hours  int not null default 24 check (early_access_hours between 0 and 168),
  updated_at          timestamptz not null default now()
);
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- ---------- Textos editáveis do site (FAQ, políticas, autenticidade, loja) ----------
-- slug: faq | politicas | autenticidade | loja. O site usa os textos padrão de js/conteudo.js
-- e substitui pelos campos salvos aqui pelo dono (painel → Textos).
create table if not exists public.site_pages (
  slug        text primary key,
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);
alter table public.site_pages enable row level security;
drop policy if exists "textos: ler" on public.site_pages;
create policy "textos: ler" on public.site_pages for select using (true);
drop policy if exists "textos: dono" on public.site_pages;
create policy "textos: dono" on public.site_pages for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Lista VIP (newsletter) ----------
create table if not exists public.subscribers (
  id          bigint generated always as identity primary key,
  email       text not null unique check (char_length(email) between 5 and 200 and email like '%@%'),
  name        text check (char_length(name) <= 120),
  whatsapp    text check (char_length(whatsapp) <= 30),
  created_at  timestamptz not null default now()
);

-- ---------- Encomendas ("Não achou? A gente traz") ----------
create table if not exists public.requests (
  id          bigint generated always as identity primary key,
  user_id     uuid references auth.users on delete set null,
  name        text not null check (char_length(name) between 2 and 120),
  contact     text not null check (char_length(contact) between 5 and 120),   -- WhatsApp ou @instagram
  item        text not null check (char_length(item) between 3 and 300),     -- marca e modelo desejados
  size        text check (char_length(size) <= 30),
  budget      text check (char_length(budget) <= 60),
  notes       text check (char_length(notes) <= 1000),
  status      text not null default 'novo' check (status in ('novo','buscando','encontrado','concluido','cancelado')),
  created_at  timestamptz not null default now()
);

-- ---------- Depoimentos / feedbacks ----------
create table if not exists public.testimonials (
  id          bigint generated always as identity primary key,
  name        text not null,
  city        text,
  text        text not null default '',
  photo       text,                                  -- URL da foto (pasta "produtos/depoimentos")
  product     text,                                  -- peça comprada (texto livre)
  rating      int not null default 5 check (rating between 1 and 5),
  visible     boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

alter table public.site_settings enable row level security;
alter table public.subscribers   enable row level security;
alter table public.requests      enable row level security;
alter table public.testimonials  enable row level security;

drop policy if exists "ajustes: ler" on public.site_settings;
create policy "ajustes: ler" on public.site_settings for select using (true);
drop policy if exists "ajustes: dono" on public.site_settings;
create policy "ajustes: dono" on public.site_settings for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "vip: cadastrar" on public.subscribers;
create policy "vip: cadastrar" on public.subscribers for insert to anon, authenticated with check (true);
drop policy if exists "vip: dono" on public.subscribers;
create policy "vip: dono" on public.subscribers for select using (public.is_admin());
drop policy if exists "vip: dono apaga" on public.subscribers;
create policy "vip: dono apaga" on public.subscribers for delete using (public.is_admin());

drop policy if exists "encomenda: criar" on public.requests;
create policy "encomenda: criar" on public.requests for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
drop policy if exists "encomenda: ler" on public.requests;
create policy "encomenda: ler" on public.requests for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "encomenda: dono atualiza" on public.requests;
create policy "encomenda: dono atualiza" on public.requests for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "encomenda: dono apaga" on public.requests;
create policy "encomenda: dono apaga" on public.requests for delete using (public.is_admin());

drop policy if exists "depoimentos: ler" on public.testimonials;
create policy "depoimentos: ler" on public.testimonials for select using (visible or public.is_admin());
drop policy if exists "depoimentos: dono" on public.testimonials;
create policy "depoimentos: dono" on public.testimonials for all using (public.is_admin()) with check (public.is_admin());


-- =====================================================================
-- Melhorias v3: "a partir de" e avisos de reposição ("Me avise quando chegar")
-- =====================================================================
alter table public.products add column if not exists price_from boolean not null default false; -- mostra "a partir de R$ X"

create table if not exists public.alerts (
  id          bigint generated always as identity primary key,
  product_id  text references public.products on delete set null,
  user_id     uuid references auth.users on delete set null,
  name        text not null check (char_length(name) between 2 and 120),
  contact     text not null check (char_length(contact) between 5 and 120),   -- WhatsApp ou e-mail
  size        text check (char_length(size) <= 30),
  notified    boolean not null default false,
  created_at  timestamptz not null default now()
);
alter table public.alerts enable row level security;
drop policy if exists "avisos: criar" on public.alerts;
create policy "avisos: criar" on public.alerts for insert to anon, authenticated
  with check ((user_id is null or user_id = auth.uid()) and notified = false);
drop policy if exists "avisos: ler" on public.alerts;
create policy "avisos: ler" on public.alerts for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "avisos: dono" on public.alerts;
create policy "avisos: dono" on public.alerts for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "avisos: dono apaga" on public.alerts;
create policy "avisos: dono apaga" on public.alerts for delete using (public.is_admin());

-- ---------- E-mail automático ao cliente (Edge Function "avisar-cliente") ----------
-- Quando o dono muda o status de uma consulta/encomenda ou marca um aviso como avisado,
-- o banco chama a função, que manda o e-mail pelo Brevo (ver supabase/functions/avisar-cliente).
-- email_status guarda o último status já avisado por e-mail (evita e-mail repetido).
alter table public.inquiries add column if not exists email_status text;
alter table public.requests  add column if not exists email_status text;
alter table public.alerts    add column if not exists email_status text;
create extension if not exists pg_net with schema extensions;

create or replace function public.avisar_cliente()
returns trigger language plpgsql security definer set search_path = public, extensions as $$
begin
  -- Endereço da função no projeto (troque se o projeto do Supabase mudar)
  perform net.http_post(
    url := 'https://clfhewzjaoleobtbiatb.supabase.co/functions/v1/avisar-cliente',
    body := jsonb_build_object('table', tg_table_name, 'id', new.id),
    headers := '{"Content-Type": "application/json"}'::jsonb
  );
  return new;
end $$;

drop trigger if exists avisar_cliente on public.inquiries;
create trigger avisar_cliente after update of status on public.inquiries
  for each row when (old.status is distinct from new.status) execute function public.avisar_cliente();
drop trigger if exists avisar_cliente on public.requests;
create trigger avisar_cliente after update of status on public.requests
  for each row when (old.status is distinct from new.status) execute function public.avisar_cliente();
drop trigger if exists avisar_cliente on public.alerts;
create trigger avisar_cliente after update of notified on public.alerts
  for each row when (new.notified and not old.notified) execute function public.avisar_cliente();

-- =====================================================================
-- Depois que o dono criar a conta dele pelo site (página "Minha conta"),
-- rode a linha abaixo trocando o e-mail para liberar o painel do dono:
--
--   update public.profiles set role = 'dono' where email = 'email-do-dono@exemplo.com';
-- =====================================================================

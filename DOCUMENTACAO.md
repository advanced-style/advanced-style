# Documentação técnica — Site Advanced Style

> Referência para desenvolvedores, modelos de IA e integrações futuras.
> **Mantenha este arquivo atualizado a cada mudança** de página, função, tabela, link ou integração (veja a seção 12).
> Última atualização: **10/12/2026** (v7: SEO, relatórios, e-mail automático, tabelas de medidas, domínio) · Desenvolvido por **RL DEV** · Soluções tecnológicas

---

## 1. Visão geral

Loja virtual da **Advanced Style** (@advanced.style): streetwear e grifes originais importadas dos EUA e Japão, com loja física na Vila Madalena (São Paulo).

- **Modelo de venda:** não há checkout no site. O cliente monta uma lista (♡) ou toca em "Comprar pelo WhatsApp" e fecha a compra com a equipe por WhatsApp ou Instagram (DM). Preço vazio = "Sob consulta".
- **Arquitetura:** site estático (HTML + CSS + JavaScript puro, **sem build**) publicado no **GitHub Pages**. O navegador conversa direto com o **Supabase** (Postgres + Auth + Storage), usando a chave **pública** e regras de segurança por linha (**RLS**).
- **Sem servidor próprio.** Qualquer coisa que exija segredo (chave secreta, envio de e-mail próprio, pagamento) precisa de uma Supabase Edge Function ou de outro backend (veja o [ROADMAP.md](ROADMAP.md)).

```
Navegador ──► GitHub Pages (HTML/CSS/JS)
    │
    └──► Supabase (chave pública + RLS)
           ├─ Postgres: products, promotions, profiles, wishlist_items, inquiries,
           │            requests, alerts, subscribers, testimonials, site_settings, site_pages
           ├─ Auth: cadastro/login por e-mail e senha
           └─ Storage: bucket público "produtos" (fotos)
    └──► ViaCEP (consulta de CEP, pública, sem chave)
    └──► wa.me / ig.me (links de WhatsApp e Instagram)
```

## 2. Links e contas

| O quê | Endereço |
|---|---|
| Site publicado | https://advanced-style.github.io/advanced-style/ |
| Repositório | https://github.com/advanced-style/advanced-style (organização `advanced-style`, público) |
| Publicação | GitHub Actions → workflow "Publicar site" (Settings → Pages → Source: GitHub Actions) |
| Supabase | organização "advanced style", projeto `advanced-style`, ref `clfhewzjaoleobtbiatb`, região São Paulo (sa-east-1) |
| API do Supabase | https://clfhewzjaoleobtbiatb.supabase.co |
| Painel do dono | `admin.html` (só abre para `profiles.role = 'dono'`) |
| Instagram | https://www.instagram.com/advanced.style/ · DM: https://ig.me/m/advanced.style |

- **Contas atuais:** RL DEV (desenvolvimento). Entrega ao dono por convite de **Owner** nas duas organizações (veja o README e o `GUIA-ENTREGA-SITE.pdf`).
- **Chaves:** só a **publishable** (`sb_publishable_…`) fica no código (`js/config.js`). A chave **secret** nunca vai para o site nem para o repositório. A senha do banco fica só com quem criou o projeto.
- O projeto **não** usa a integração "GitHub" do Supabase, de propósito (facilita a transferência).

## 3. Páginas

| Arquivo | `data-page` | Função |
|---|---|---|
| `index.html` | `home` | Vitrine: hero, próximo drop (contagem), novidades, encomenda, categorias, vendidos recentemente, marcas, loja física, confiança, Lista VIP |
| `loja.html` | `loja` | Catálogo com categorias, busca (`?q=`), filtros (marca, tamanho, pronta entrega, esconder vendidos) e ordenação. Parâmetros: `?cat=tenis\|roupas\|bones\|kits`, `?q=texto`, `?brand=Marca` |
| `produto.html` | `produto` | Página da peça (`?id=slug`): galeria (deslizar, tela cheia, zoom), preço (Pix/parcelas/"a partir de"), condição, itens inclusos, disponibilidade, drop, guia de tamanhos, WhatsApp, "Me avise quando chegar", barra fixa no celular |
| `conta.html` | `conta` | Cadastro (com WhatsApp), login, recuperação de senha, perfil com endereço por CEP, consultas, encomendas e lista. `?modo=criar` foca o cadastro |
| `admin.html` | `admin` | Painel do dono (abas na seção 6). `noindex` |
| `encomenda.html` | `encomenda` | Formulário "Não achou? A gente traz" (`?item=` pré-preenche) |
| `autenticidade.html` | `autenticidade` | Como a loja verifica as peças + escala de condição (editável no painel) |
| `feedbacks.html` | `feedbacks` | Depoimentos reais cadastrados no painel |
| `faq.html` | `faq` | Perguntas frequentes (texto editável no painel → Textos) |
| `politicas.html` | `politicas` | Privacidade (LGPD) e trocas/devoluções (CDC art. 49). Âncoras `#privacidade`, `#trocas`. Texto editável no painel |
| `404.html` | `404` | Página de erro do GitHub Pages (ajusta `<base>` sozinha) |

Todas as páginas carregam, nesta ordem: supabase-js (CDN) → `js/config.js` → `js/products.js` → `js/db.js` → `js/sizecharts.js` → `js/conteudo.js` → `js/app.js` → script da página (`conta.js`, `admin.js`, `paginas.js`).

## 4. Arquivos JavaScript

### `js/config.js`
`window.AS_CONFIG = { supabaseUrl, supabaseAnonKey }`. Vazio = modo local (sem banco, catálogo de `products.js`, sem conta/painel).

### `js/products.js`
`PRODUCTS` (catálogo de reserva/origem do seed), `CATEGORIES`, `BRANDS`, `STORE` (instagram, dm, handle, city).

### `js/db.js` → `window.ASDB`
| Membro | Descrição |
|---|---|
| `state` | `{ online, sb, user, profile, promotions, settings, pages, error, initialHash }` (`pages` = textos salvos em `site_pages`, por slug) |
| `ready` | Promise: sessão + produtos visíveis + promoções + perfil + `site_settings` carregados. Substitui o conteúdo de `PRODUCTS` |
| `fromRow(r)` | Converte linha do banco em produto do site (campos em camelCase: `oldPrice, priceFrom, desc, ig, condition, included, availability, leadTime, measurements, releaseAt, earlyAccess, updatedAt`) |
| `applyPromotions(list, promos)` | Aplica a maior promoção ativa (por produto, categoria ou site todo) |
| `isActive(promo)`, `activePromos()` | Promoções no ar |
| `dropState(p)` | `{ upcoming, at, canBuy, early }` considerando acesso antecipado |
| `isAdmin()`, `loadProfile()` | Papel do usuário |
| `DEFAULT_SETTINGS` | `{ whatsapp:"", pix_discount:0, installments:10, early_access_hours:24 }` |

### `js/sizecharts.js` → `window.SIZECHARTS`
Tabelas oficiais de medidas (Nike Brasil, adidas, New Balance, ASICS, Converse, Vans e New Era, consultadas em 10/12/2026) e modelos em branco. Uma tabela pode ter `note` (dica da marca, ex.: Converse veste grande).
- `suggest(produto)` → chave da tabela pela marca + categoria (`nike-calcados-masc`, `nike-camisetas-masc`, `nike-calcas-masc`, `nike-bones`, `adidas-calcados`, `adidas-camisetas`, `adidas-calcas`, `newbalance-calcados`, `asics-calcados-masc`, `asics-calcados-fem` (nome com "fem"/"wmns"), `converse-calcados`, `vans-calcados`, `newera-bones`, `peca-roupa`, `peca-calcado`, `peca-bone`; kits = nenhuma)
- `forProduct(p)` → `p.measurements` (editada no painel) ou a automática
- `fromKey(key)`, `CHARTS`, `HOWTO`
- **Para adicionar uma marca:** criar a entrada em `CHARTS` (com `source`), incluir a regra em `suggest()` e registrar a fonte aqui.

### `js/conteudo.js` → `window.ASCONTENT`
Textos editáveis pelo dono. `DEFAULTS` traz o texto padrão de cada parte; o que o dono salva na tabela `site_pages` substitui o padrão campo a campo (campo vazio = volta ao padrão).
| Slug | Campos | Onde aparece |
|---|---|---|
| `loja` | `announce[]` (faixa do topo), `city` (rodapé), `store_title`, `store_text`, `store_btn`, `address`, `hours` (seção Loja física da home), `shipping`, `payment` (página do produto) | home, rodapé, todas as páginas, produto |
| `faq` | `intro`, `sections[{title, items[{q, a}]}]` | faq.html |
| `politicas` | `updated`, `privacidade`, `trocas` | politicas.html |
| `autenticidade` | `intro`, `steps[{title, text}]`, `fotos`, `garantia`, `conditions{ds, como-novo, excelente, muito-bom, bom}` | autenticidade.html e descrição da condição no produto |

- `get(slug)` → padrão + o que foi salvo. `rich(texto)` → HTML seguro com parágrafos (linha em branco), `**negrito**` e `[texto](link)` (só links http(s), mailto, tel, # ou páginas .html). `inline(texto)` → o mesmo, sem parágrafos.
- **Para tornar outro texto editável:** colocar o padrão em `DEFAULTS`, renderizar com `ASCONTENT.get` na página e incluir o campo no formulário de `tabTexts()` (`admin.js`).

### `js/app.js` → `window.AS`
Monta cabeçalho, rodapé, gaveta da lista, botão flutuante do WhatsApp, modal do guia de tamanhos e as páginas `home`, `loja` e `produto`. Dispara `document` → `"as:ready"` quando tudo está montado (scripts de página escutam esse evento).

| Função | Uso |
|---|---|
| `card(p)` | HTML do card de produto |
| `priceHTML(p, full)` | Preço com "a partir de", riscado, Pix e parcelas (lê `site_settings`) |
| `toast(msg, {label, fn}?)` | Aviso rápido, com botão de ação opcional ("Ver lista", "Desfazer") |
| `done(el, {icon, eyebrow, title, text, steps, actions, foot})` | **Tela de confirmação** que substitui um formulário depois do envio. Ícones: `mail`, `check`, `star`, `box`. **Use sempre que um envio precisar de retorno visível** |
| `getList()`, `setList(l)`, `openDrawer()`, `updateCount()` | Lista de interesse (localStorage `as_lista` + tabela `wishlist_items` se logado) |
| `waLink(texto)` | Link `wa.me` para o WhatsApp da loja (vazio se não configurado) |
| `maskPhone`, `maskCep`, `bindMask(input, fn)`, `digits` | Máscaras de formulário |
| `sizeTable(chart, destaque)`, `countdown(el, ts, fim)` | Tabela de medidas e contagem regressiva |
| `CONDITIONS`, `INCLUDED` | Escala de condição (`ds, como-novo, excelente, muito-bom, bom`) e itens inclusos padrão |
| `pageUrl(p)` | Endereço canônico da peça: `<siteUrl>p/<id>.html` (página gerada para o Google) |
| `setLd(id, dados)`, `setMeta(seletor, attr, valor)` | Dados estruturados (JSON-LD) e metatags na página: `Product` no produto, `ClothingStore` na home |
| `settings()`, `IMG(nome)`, `esc()`, `fmt()`, `fmt2()`, `ICON` | Utilitários |

### `js/conta.js`
Fluxos: login, cadastro (nome, e-mail, WhatsApp, senha, aceite LGPD), "Confira seu e-mail" (com reenviar/corrigir), "Esqueci minha senha", nova senha (evento `PASSWORD_RECOVERY`), "Conta confirmada" (hash `type=signup` guardado em `ASDB.state.initialHash`), perfil com endereço por CEP (ViaCEP), consultas e encomendas.

### `js/admin.js`
Abas: **Produtos** (editor completo, fotos, medidas, drop), **Promoções**, **Consultas** (com "Responder no WhatsApp"), **Encomendas** ("Avisar no WhatsApp"), **Avisos** (reposição, marcar avisado), **Lista VIP** (copiar/baixar CSV), **Feedbacks** (com foto), **Clientes**, **Textos** (loja e faixa do topo, FAQ com grupos e perguntas, privacidade e trocas, autenticidade e escala de condição; botão "Voltar ao texto padrão"), **Ajustes** (WhatsApp, Pix, parcelas, horas de acesso antecipado), **Relatórios** (período 7/30/90/365 dias: consultas, encomendas, avisos, Lista VIP, novos clientes, vendidas; consultas por semana nas últimas 8 semanas; canal WhatsApp x Instagram; peças mais procuradas = consulta×3 + aviso×2 + lista×1; encomendas mais pedidas). Consultas, Encomendas e Avisos têm botão **Apagar** e, quando o contato é e-mail, **Responder/Avisar por e-mail** (abre o programa de e-mail). Ao mudar o status, o cliente recebe e-mail automático (seção 7). Fotos são reduzidas no navegador (1200 px, JPEG 0.85) e enviadas para `produtos/<id-do-produto>/…` (depoimentos em `produtos/depoimentos/…`).

### `js/paginas.js`
Formulário de encomenda (insere em `requests`) e página de feedbacks (lê `testimonials`).

## 5. Banco de dados (Supabase)

Arquivo único e **idempotente**: [`supabase/schema.sql`](supabase/schema.sql) (pode rodar de novo sem perder dados). Catálogo inicial: [`supabase/seed.sql`](supabase/seed.sql) (gerado por `node tools/gerar-seed.js`).

| Tabela | Conteúdo | Quem lê | Quem escreve |
|---|---|---|---|
| `profiles` | 1 por usuário: nome, e-mail, WhatsApp (`phone`), Instagram, endereço (`cep, street, number, complement, district, city, state`), `role` (`cliente`/`dono`) | o próprio e o dono | o próprio (só colunas liberadas por `grant`); criado por trigger no cadastro (lê `full_name` e `phone` do metadata) |
| `products` | catálogo (id = slug), preço, `price_from`, `old_price`, tamanhos, fotos, status, `visible`, `condition`, `included[]`, `availability` (`pronta`/`encomenda`), `lead_time`, `measurements` (jsonb), `release_at`, `early_access` | todos (visíveis); dono vê tudo | dono |
| `promotions` | % por site, categoria ou produtos, com período | todos | dono |
| `wishlist_items` | lista do cliente logado | o próprio e o dono (relatórios) | o próprio |
| `inquiries` | listas enviadas (itens jsonb, `channel` whatsapp/instagram, status, `email_status`) | o próprio e o dono | cliente cria; dono atualiza/apaga |
| `requests` | encomendas ("A gente traz"), `email_status` | o próprio e o dono | qualquer visitante cria; dono atualiza/apaga |
| `alerts` | "Me avise quando chegar" (produto, contato, tamanho, `notified`) | o próprio e o dono | qualquer visitante cria; dono atualiza/apaga |
| `subscribers` | Lista VIP (e-mail único) | dono | qualquer visitante cria; dono apaga |
| `testimonials` | feedbacks (nome, texto, foto, nota, visível) | todos (visíveis) | dono |
| `site_pages` | textos editáveis (`slug`, `data` jsonb, `updated_at`); ver `js/conteudo.js` | todos | dono |
| `site_settings` | 1 linha (`id = 1`): `whatsapp` (DDI+DDD+número), `pix_discount`, `installments`, `early_access_hours` | todos | dono |

- `email_status` (em `inquiries`, `requests`, `alerts`): último status já avisado por e-mail; evita e-mail repetido.
- Gatilhos `avisar_cliente` (status de `inquiries`/`requests`, `notified` de `alerts`) chamam a Edge Function `avisar-cliente` via `pg_net` (`net.http_post`).
- Função `public.is_admin()` (security definer) decide permissões de dono.
- Storage: bucket público `produtos`; só o dono envia/apaga.
- **Tornar alguém dono:** `update public.profiles set role = 'dono' where email = '…';` (a pessoa precisa ter criado a conta antes).
- Dono atual (desenvolvimento): conta da RL DEV.

## 6. Autenticação e e-mails

- E-mail + senha, com confirmação por e-mail. Site URL e Redirect URLs em **Authentication → URL Configuration**: `https://advanced-style.github.io/advanced-style/` (+ `/**`) e `http://localhost:5174/**`.
- **Envio pelo Brevo (SMTP próprio, ativo desde 10/12/2026):** Authentication → Emails → SMTP Settings. Servidor `smtp-relay.brevo.com`, porta 587, remetente **Advanced Style** `<rafael.dark@hotmail.com>` (provisório, conta Brevo da RL DEV). A chave SMTP fica só no Supabase (criptografada); nunca no repositório. Limite do Supabase com SMTP próprio: 30 e-mails/hora (ajustável em Auth → Rate Limits). Plano grátis do Brevo: 300 e-mails/dia.
- **Modelos em português** aplicados no Supabase (Authentication → Emails → Templates): confirmar cadastro, redefinir senha, link de acesso, alterar e-mail e convite. Fonte em [`supabase/emails/`](supabase/emails/) (assunto no comentário da 1ª linha). Ao mudar um modelo, editar o arquivo **e** colar no Supabase. A logo do topo é a imagem `assets/email/logo.png` (663×214, exibida com 200 px), servida pelo site publicado; gerada a partir da logo do site (Inter 900 + Mr Dafoe, vermelho #e1262d). Se o endereço do site mudar, atualizar o `src` da imagem nos 5 modelos.
- **Entrega:** o dono cria a própria conta Brevo e troca remetente, usuário e chave no Supabase (passo 8 do `GUIA-ENTREGA-SITE.pdf`).
- Remetente Hotmail/Gmail pode cair no spam; o ideal é um e-mail com domínio próprio autenticado no Brevo (DKIM/DMARC).

## 7. Integrações externas

| Serviço | Uso | Observações |
|---|---|---|
| Brevo | SMTP dos e-mails de autenticação (configurado no Supabase, não no site) e API dos e-mails automáticos | Conta grátis; ver seção 6 |
| Edge Function `avisar-cliente` | Código em [`supabase/functions/avisar-cliente/index.ts`](supabase/functions/avisar-cliente/index.ts); publicada pelo painel do Supabase (Edge Functions → editor), **sem verificação de JWT** (é chamada pelo banco). Recebe `{table, id}`, relê a linha com a chave interna, acha o e-mail do cliente (conta ou contato digitado) e envia pelo Brevo. Segredos em Edge Functions → Secrets: `BREVO_API_KEY` (chave de API do Brevo, colada pelo responsável), `SENDER_EMAIL`, `SITE_URL`. E-mails: consulta respondida/vendida/cancelada; encomenda buscando/encontrada/concluída/cancelada; aviso "Chegou!". Ao mudar o código: editar o arquivo **e** colar no editor da função | Logs em Edge Functions → avisar-cliente → Logs |
| Google | Páginas `p/<id>.html`, `sitemap.xml` e `robots.txt` gerados no deploy (seção 8) | Enviar o sitemap no Google Search Console |
| ViaCEP | `https://viacep.com.br/ws/{cep}/json/` em `conta.js` | Público, sem chave. Se falhar, o cliente preenche à mão |
| WhatsApp | `https://wa.me/{numero}?text=` | Número vem de `site_settings.whatsapp`. Vazio = botões escondidos |
| Instagram | `STORE.dm` | Fallback de atendimento |
| Tabelas de medidas | Nike Brasil (`static.nike.com.br/web/prd/tabela-de-medidas.html`), adidas (`adidas.com/us/help/size_charts`), New Balance (`dk.newbalance.eu/en/size-guide.html`), ASICS (`asics.com.br/tabela-de-medidas`), Converse (`converse.com/uk/en/size-chart-guide`), Vans (`vans.com/en-us/help/size-charts`), New Era (`neweracap.com/pages/sizing-chart`) | Copiadas para `sizecharts.js` (não há API pública). Revisar 1x por ano |
| supabase-js v2 | CDN jsDelivr | Sem build |

**Como integrar algo novo (checklist):**
1. Dados novos → tabela/coluna em `schema.sql` (idempotente: `if not exists`, `drop policy if exists`) **com RLS**.
2. Rodar o `schema.sql` inteiro no SQL Editor do Supabase.
3. Leitura no site → `db.js` (`fromRow`) ou direto na página; escrita do dono → `admin.js`.
4. Segredos (chaves privadas, tokens) **nunca** no front-end: usar Supabase Edge Function.
5. Atualizar esta documentação, o `ROADMAP.md` e o `README.md`.

## 8. Publicação e rotinas

- `.github/workflows/publicar.yml`: a cada push em `main`, copia `*.html manifest.webmanifest css js assets` para `_site` e publica no Pages (~1 min). Também roda **todo dia às 06:17 (Brasília)** para atualizar as páginas do Google com produtos novos. **Arquivo novo fora dessas pastas precisa ser incluído no `cp`.**
- **Google (SEO):** no deploy, `node tools/gerar-seo.js _site` lê os produtos visíveis do Supabase e gera `p/<id>.html` (título, descrição, `og:` e JSON-LD `Product` já no HTML, `<base href="../">`), `sitemap.xml` e `robots.txt` (bloqueia `admin.html` e `conta.html`). Esses arquivos não vão para o Git (`.gitignore`). Produto criado depois do último deploy: `404.html` redireciona `p/<id>.html` para `produto.html?id=<id>`. Os links internos usam `AS.pageUrl()`. No endereço `github.io/advanced-style/` o `robots.txt` não fica na raiz do domínio; ele só vale com o domínio próprio. Enviar `<site>/sitemap.xml` no Google Search Console.
- **Domínio próprio:** `node tools/trocar-dominio.js https://www.dominio.com.br/` mostra o que muda; com `--aplicar` troca o endereço em `js/config.js` (`siteUrl`), HTML (`og:`), modelos de e-mail e docs, e cria o `CNAME` (copiado no deploy). Depois: (1) DNS no registro do domínio apontando para o GitHub Pages (CNAME `www` → `advanced-style.github.io`; registros A do apex 185.199.108–111.153); (2) GitHub → Settings → Pages → Custom domain + Enforce HTTPS; (3) Supabase → Authentication → URL Configuration (Site URL e Redirect URLs); (4) colar os 5 modelos de e-mail de novo no Supabase; (5) segredo `SITE_URL` da função `avisar-cliente`; (6) Google Search Console com o novo sitemap; (7) opcional: autenticar o domínio no Brevo (DKIM/DMARC) e trocar o remetente para um e-mail do domínio.
- `.github/workflows/manter-banco-ativo.yml`: consulta o Supabase a cada 3 dias para o plano grátis não pausar (o GitHub desliga rotinas após 60 dias sem commits; reativar em Actions).
- Ícones: `assets/favicon.svg`, `assets/icons/icon-180|192|512.png`; `manifest.webmanifest` (adicionar à tela inicial).
- Prévia de links (WhatsApp/Instagram): `og:image` absoluto em todas as páginas. **Se o endereço mudar (domínio próprio), atualizar `og:url`/`og:image`, o Site URL do Supabase e esta documentação.**

## 9. Desenvolvimento local

```
node tools/serve.js . 5174      → http://localhost:5174
```
Com `js/config.js` preenchido, o local usa o **banco real** (cuidado com dados de teste; apague depois). Para trabalhar sem banco, esvazie temporariamente os valores de `config.js` (não faça commit assim).

## 10. Convenções

- Textos do site em **português do Brasil**, claros e diretos.
- **Tudo que depende das regras do dono** (políticas, prazos, frete, pagamento, endereço, horários, avisos) deve ser editável pelo painel (`js/conteudo.js` + aba Textos ou `site_settings` + aba Ajustes), nunca fixo no HTML.
- Depois de qualquer envio de formulário: tela de confirmação com `AS.done()` (nunca só uma linha de texto).
- Ações rápidas (♡, remover): `AS.toast()` com ação "Ver lista"/"Desfazer".
- Escapar sempre conteúdo vindo do banco com `AS.esc()`.
- Assinatura e autoria: **RL DEV · Soluções tecnológicas** (cabeçalho dos arquivos e `meta author`).
- Commits em português, sem linhas de atribuição a ferramentas de IA.

## 11. Pendências conhecidas
Veja [ROADMAP.md](ROADMAP.md).

## 12. Manutenção desta documentação

Atualize **neste mesmo commit** sempre que mudar: páginas, funções exportadas (`AS`, `ASDB`, `SIZECHARTS`), tabelas/colunas/políticas, links, contas, integrações ou rotinas. Atualize a data no topo. Em revisões periódicas (ao fim de cada fase do roadmap), confira se cada item ainda bate com o código.

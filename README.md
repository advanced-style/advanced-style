# Advanced Style — site

Site da loja **Advanced Style** (@advanced.style): streetwear e grifes importadas, loja física na Vila Madalena, SP.

- **Hospedagem:** GitHub Pages (grátis)
- **Banco de dados, login e fotos:** Supabase (plano grátis)
- Site em HTML, CSS e JavaScript puros, sem etapa de build

## Estrutura

```
index.html  loja.html  produto.html   Páginas da loja
conta.html                            Cadastro, login, dados do cliente, lista e consultas
admin.html                            Painel do dono (produtos, preços, fotos, promoções)
css/style.css                         Estilos
js/config.js                          CONEXÃO com o Supabase (URL + chave pública)
js/db.js                              Lê catálogo/promoções do banco (ou do products.js, se não conectado)
js/app.js                             Cabeçalho, rodapé, cards, lista e páginas da loja
js/conta.js  js/admin.js              Lógica da conta e do painel
js/products.js                        Catálogo de reserva / origem do catálogo inicial
supabase/schema.sql                   Tabelas, segurança (RLS) e pasta de fotos
supabase/seed.sql                     17 produtos iniciais
.github/workflows/                    Publicação automática + rotina que mantém o banco ativo
tools/serve.js                        Servidor local (node tools/serve.js → http://localhost:5173)
_arquivo/                             Fora do site e fora do GitHub (fotos originais)
```

## Configuração (uma vez só)

### 1. Supabase (conta do dono)
1. Criar conta em supabase.com e um projeto (região **South America (São Paulo)**).
2. **SQL Editor → New query**: colar `supabase/schema.sql` → **Run**. Depois colar `supabase/seed.sql` → **Run**.
3. **Project Settings → API**: copiar **Project URL** e a chave **anon / publishable** para `js/config.js`.
   **Nunca** use a chave `service_role` / `secret` no site.
4. **Authentication → URL Configuration**:
   - Site URL: endereço do site (ex.: `https://usuario.github.io/advanced-style/`)
   - Redirect URLs: o mesmo endereço + `conta.html` (e `http://localhost:5173/conta.html` para testes)
5. O dono cria a conta dele pelo site (**Minha conta → Criar conta**) e, no SQL Editor, roda:
   ```sql
   update public.profiles set role = 'dono' where email = 'email-do-dono@exemplo.com';
   ```
   Pronto: o botão **Painel do dono** aparece em Minha conta (ou acesse `admin.html`).

### 2. GitHub (conta do dono)
1. Criar um repositório **público** (o GitHub Pages grátis exige repositório público; não há senhas no código — a chave do Supabase é pública por natureza e os dados são protegidos pelas regras do banco).
2. **Settings → Collaborators → Add people**: convidar o desenvolvedor (grátis).
3. Enviar os arquivos para a branch `main`.
4. **Settings → Pages → Source: GitHub Actions**. Cada alteração enviada publica o site sozinha (aba **Actions**).
5. Domínio próprio (opcional): **Settings → Pages → Custom domain**. Depois, atualizar o Site URL no Supabase e o `og:image` dos HTML para o endereço completo.

## Dia a dia (painel do dono)
- **Produtos:** criar, editar marca/nome/categoria, preço (vazio = "Sob consulta"), preço "de", tamanhos, selo, descrição, posição na vitrine, mostrar/ocultar, status (disponível, reservado, vendido) e fotos (envio pelo celular, já reduzidas automaticamente; setas para reordenar; a 1ª é a capa).
- **Promoções:** % de desconto por site inteiro, categoria ou produtos escolhidos, com início/fim. Vale para produtos com preço; aparece riscado e na faixa do topo.
- **Consultas:** listas que clientes logados enviaram pelo Instagram, com status.
- **Clientes:** contas cadastradas.

## Observações
- **Plano grátis do Supabase** pausa o projeto após 7 dias sem uso; a rotina `manter-banco-ativo` evita isso (o GitHub desliga rotinas agendadas após 60 dias sem alterações no repositório — basta reativar em Actions).
- **E-mails de confirmação/senha**: o envio padrão do Supabase tem limite baixo por hora. Para volume maior, configurar um SMTP (ex.: Resend, Brevo) em Authentication → Emails.
- Sem `js/config.js` preenchido, o site funciona com o catálogo de `js/products.js` (sem cadastro e sem painel).
- Para regenerar `supabase/seed.sql` a partir de `js/products.js`: `node tools/gerar-seed.js`.

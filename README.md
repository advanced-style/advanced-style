# Advanced Style — site

Site da loja **Advanced Style** (@advanced.style): streetwear e grifes importadas, loja física na Vila Madalena, SP.

- **Hospedagem:** GitHub Pages (grátis)
- **Banco de dados, login e fotos:** Supabase (plano grátis)
- Site em HTML, CSS e JavaScript puros, sem etapa de build
- Desenvolvido por **RL DEV** · Soluções tecnológicas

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

## Contas: desenvolvimento agora, entrega ao dono no final

O projeto é montado nas contas da **RL DEV** e, ao final, entregue ao dono da loja. Para a entrega não mudar endereço nem chaves:

- **GitHub:** criar uma **organização grátis** (ex.: `advancedstyle`) e o repositório `advanced-style` dentro dela. O site fica em `https://advancedstyle.github.io/advanced-style/`. Na entrega, o dono vira **Owner** da organização e o endereço continua o mesmo.
  *Se o repositório estiver na conta pessoal, a entrega é por **Settings → Transfer ownership**. Nesse caso o endereço do site muda para o usuário do dono, e é preciso atualizar o Site URL no Supabase. A RL DEV fica como colaboradora.*
- **Supabase:** criar uma **organização própria** (ex.: `Advanced Style`, plano Free) e o projeto dentro dela. Na entrega, convidar o dono como **Owner** dessa organização e depois rebaixar ou remover a conta RL DEV. A URL e as chaves não mudam, então o site não precisa de alteração.
  *Alternativa: **Project Settings → General → Transfer project** para uma organização do dono. É preciso ser Owner da origem e membro da organização de destino, e o projeto não pode ter a integração com o GitHub do Supabase ligada.*

## Configuração (uma vez só)

### 1. GitHub
1. Criar a organização (**+ → New organization → Free**) e, dentro dela, o repositório **público** `advanced-style`, **vazio** (sem README, .gitignore ou licença). O GitHub Pages grátis exige repositório público. Não há senhas no código: a chave do Supabase é pública por natureza e os dados ficam protegidos pelas regras do banco.
2. **Settings → Pages → Source: GitHub Actions**.
3. Enviar os arquivos:
   ```
   git remote add origin https://github.com/ORGANIZACAO/advanced-style.git
   git push -u origin main
   ```
4. Aba **Actions**: "Publicar site" com ✓. O endereço aparece em **Settings → Pages**.

### 2. Supabase
1. Criar a organização e o projeto `advanced-style` (região **South America (São Paulo)**).
2. **SQL Editor → New query**: colar `supabase/schema.sql` e clicar em **Run**. Em seguida, uma nova query com `supabase/seed.sql` e **Run**.
3. **Connect** (ou **Project Settings → Data API / API Keys**): copiar a **Project URL** e a chave **publishable / anon** para `js/config.js`. Fazer commit e push.
   **Nunca** use a chave `secret` / `service_role` no site.
4. **Authentication → URL Configuration**:
   - Site URL: endereço do site (ex.: `https://advancedstyle.github.io/advanced-style/`)
   - Redirect URLs: o mesmo endereço + `conta.html`, e `http://localhost:5173/conta.html` para testes
5. Criar a conta pelo site (**Minha conta → Criar conta**) e liberar o painel no SQL Editor:
   ```sql
   update public.profiles set role = 'dono' where email = 'email@exemplo.com';
   ```

### 3. Entrega ao dono (no final)
Passo a passo para o dono em `GUIA-ENTREGA-SITE.pdf` (fica fora do repositório):
1. GitHub: convidar o dono para a organização como **Owner** (Settings → People → Invite member → Role: Owner).
2. Supabase: Organization → Team → Invite member → Role: **Owner**.
3. O dono cria a conta dele no site e roda o comando `update … set role = 'dono'` com o e-mail dele.
4. A RL DEV passa para Developer ou Member (ou sai), conforme o combinado de manutenção.
5. Se houver domínio próprio: Settings → Pages → Custom domain, atualizar o Site URL no Supabase e o `og:image` dos HTML.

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

---

**RL DEV** · Soluções tecnológicas

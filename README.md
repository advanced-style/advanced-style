# Advanced Style — site

> Última atualização: 10/12/2026

Site da loja **Advanced Style** (@advanced.style): streetwear e grifes importadas, loja física na Vila Madalena, SP.

- **Hospedagem:** GitHub Pages (grátis)
- **Banco de dados, login e fotos:** Supabase (plano grátis)
- Site em HTML, CSS e JavaScript puros, sem etapa de build
- Desenvolvido por **RL DEV** · Soluções tecnológicas

**No ar:** https://advanced-style.github.io/advanced-style/ · Repositório: `advanced-style/advanced-style` · Supabase: projeto `advanced-style` (ref `clfhewzjaoleobtbiatb`, São Paulo).

> Documentação técnica completa em [DOCUMENTACAO.md](DOCUMENTACAO.md). Próximos passos e decisões em [ROADMAP.md](ROADMAP.md).

## Estrutura

```
index.html  loja.html  produto.html   Páginas da loja
encomenda.html  autenticidade.html  feedbacks.html  faq.html  politicas.html  404.html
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
supabase/emails/                      Modelos de e-mail em português (exigem SMTP próprio)
js/sizecharts.js  js/paginas.js       Tabelas de medidas oficiais; encomendas e feedbacks
js/conteudo.js                        Textos editáveis pelo dono (padrões + painel → Textos)
.github/workflows/                    Publicação automática + rotina que mantém o banco ativo
tools/serve.js                        Servidor local (node tools/serve.js . 5174 → http://localhost:5174)
_arquivo/                             Fora do site e fora do GitHub (fotos originais)
```

## Contas: desenvolvimento agora, entrega ao dono no final

O projeto é montado nas contas da **RL DEV** e, ao final, entregue ao dono da loja. Para a entrega não mudar endereço nem chaves:

- **GitHub:** criar uma **organização grátis** `advanced-style` (feito) e o repositório `advanced-style` dentro dela. O site fica em `https://advanced-style.github.io/advanced-style/`. Na entrega, o dono vira **Owner** da organização e o endereço continua o mesmo.
  *Se o repositório estiver na conta pessoal, a entrega é por **Settings → Transfer ownership**. Nesse caso o endereço do site muda para o usuário do dono, e é preciso atualizar o Site URL no Supabase. A RL DEV fica como colaboradora.*
- **Supabase:** criar uma **organização própria** (ex.: `Advanced Style`, plano Free) e o projeto dentro dela. Na entrega, convidar o dono como **Owner** dessa organização e depois rebaixar ou remover a conta RL DEV. A URL e as chaves não mudam, então o site não precisa de alteração.
  *Alternativa: **Project Settings → General → Transfer project** para uma organização do dono. É preciso ser Owner da origem e membro da organização de destino, e o projeto não pode ter a integração com o GitHub do Supabase ligada.*

## Configuração (uma vez só)

### 1. GitHub
1. Criar a organização (**+ → New organization → Free**) e, dentro dela, o repositório **público** `advanced-style`, **vazio** (sem README, .gitignore ou licença). O GitHub Pages grátis exige repositório público. Não há senhas no código: a chave do Supabase é pública por natureza e os dados ficam protegidos pelas regras do banco.
2. **Settings → Pages → Source: GitHub Actions**.
3. Enviar os arquivos:
   ```
   git remote add origin https://github.com/advanced-style/advanced-style.git
   git push -u origin main
   ```
4. Aba **Actions**: "Publicar site" com ✓. O endereço aparece em **Settings → Pages**.

### 2. Supabase
1. Criar a organização e o projeto `advanced-style` (região **South America (São Paulo)**).
2. **SQL Editor → New query**: colar `supabase/schema.sql` e clicar em **Run**. Em seguida, uma nova query com `supabase/seed.sql` e **Run**.
3. **Connect** (ou **Project Settings → Data API / API Keys**): copiar a **Project URL** e a chave **publishable / anon** para `js/config.js`. Fazer commit e push.
   **Nunca** use a chave `secret` / `service_role` no site.
4. **Authentication → URL Configuration**:
   - Site URL: endereço do site `https://advanced-style.github.io/advanced-style/`
   - Redirect URLs: `https://advanced-style.github.io/advanced-style/**` e `http://localhost:5174/**` (feito)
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
- **Consultas:** listas enviadas pelos clientes, com status e botão "Responder no WhatsApp".
- **Encomendas:** pedidos "A gente traz", com botão "Avisar no WhatsApp".
- **Avisos:** clientes que pediram "Me avise quando chegar"; marque como avisado depois de falar com eles.
- **Lista VIP:** e-mails para novidades (copiar ou baixar planilha).
- **Feedbacks:** depoimentos reais com foto, exibidos na página Feedbacks.
- **Clientes:** contas cadastradas, com WhatsApp e endereço.
- **Textos:** faixa do topo, loja física (endereço e horário), envio e pagamento, Perguntas frequentes, Privacidade e trocas, Autenticidade. Aceita **negrito** e [links](pagina.html); "Voltar ao texto padrão" desfaz.
- **Relatórios:** resumo do período (consultas, encomendas, avisos, Lista VIP, clientes, vendidas), consultas por semana e peças mais procuradas.
- **E-mail automático:** ao mudar o status de uma consulta ou encomenda, ou marcar um aviso como avisado, o cliente recebe um e-mail da loja (se tiver e-mail).
- **Ajustes:** WhatsApp da loja (sem ele os botões de WhatsApp ficam escondidos), desconto no Pix, parcelas e acesso antecipado dos drops.
- **No produto:** condição, itens inclusos, pronta entrega/encomenda, "a partir de", drop com data, e a tabela de medidas (vem automática para Nike/Jordan, adidas, New Balance, ASICS, Converse, Vans e bonés New Era; pode ser editada).

## Observações
- **Plano grátis do Supabase** pausa o projeto após 7 dias sem uso; a rotina `manter-banco-ativo` evita isso (o GitHub desliga rotinas agendadas após 60 dias sem alterações no repositório — basta reativar em Actions).
- **E-mails de confirmação/senha**: saem em português, com o nome Advanced Style, pelo **Brevo** (SMTP configurado em Supabase → Authentication → Emails). Remetente provisório: e-mail da RL DEV; na entrega o dono troca pelo dele (passo 8 do guia). Modelos em `supabase/emails/`.
- Sem `js/config.js` preenchido, o site funciona com o catálogo de `js/products.js` (sem cadastro e sem painel).
- **Google:** cada peça tem página própria e o site gera `sitemap.xml` sozinho todo dia. Com o domínio próprio, enviar o sitemap no Google Search Console.
- **Domínio próprio:** `node tools/trocar-dominio.js https://www.seudominio.com.br/ --aplicar` e seguir a seção 8 da DOCUMENTACAO.
- Para regenerar `supabase/seed.sql` a partir de `js/products.js`: `node tools/gerar-seed.js`.

---

**RL DEV** · Soluções tecnológicas

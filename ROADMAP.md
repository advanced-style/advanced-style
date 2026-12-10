# Roadmap — Site Advanced Style

> Bússola do projeto: o objetivo principal, o que já foi feito, o que vem agora e o que fica para depois.
> Antes de começar qualquer tarefa, leia a **Visão** e confira se ela continua valendo. Ao terminar, mova o item e atualize a data.
> Última atualização: **10/12/2026** · **RL DEV** · Soluções tecnológicas

## Visão (o raciocínio principal)

1. **Vender peças exclusivas com confiança.** O site existe para levar o cliente até a conversa de compra (WhatsApp/Instagram) já convencido: peça original, condição clara, tamanho certo, preço visível sempre que possível.
2. **Experiência convidativa e sem atrito.** Toda ação do cliente tem resposta visível (telas de confirmação, avisos com "Ver lista/Desfazer", carregamento), funciona bem no celular e pede o mínimo de dados.
3. **O dono opera sozinho.** Tudo que muda no dia a dia (produtos, preços, fotos, drops, medidas, promoções, contatos) é feito pelo painel, sem código.
4. **Custo zero ou quase zero.** GitHub Pages + Supabase Free. Nada que exija servidor pago sem decisão explícita do dono.
5. **Entregável.** Contas em organizações próprias da loja; o dono assume como Owner sem mudar endereço nem chaves.

Se uma ideia nova não serve a pelo menos um desses pontos, ela vai para "Ideias" e não para "Agora".

## Concluído

### Fase 1 — Base (01/12/2026)
- Layout aprovado, 17 produtos do Instagram, catálogo, página de produto, lista de interesse via DM.

### Fase 2 — Banco, contas e painel (01–10/12/2026)
- Supabase (RLS, Storage), cadastro/login, Minha conta, painel do dono (produtos, fotos, promoções, consultas, clientes).
- Organização GitHub `advanced-style`, publicação automática, rotina que mantém o banco ativo.

### Fase 3 — Confiança e conversão (10/12/2026)
- Condição da peça e itens inclusos; página Autenticidade.
- WhatsApp com mensagem pronta; Pix e parcelas configuráveis; preço "a partir de".
- Guia de tamanhos automático (Nike/adidas oficiais) e editável por peça.
- Lista VIP no banco; encomendas ("A gente traz"); pronta entrega x encomenda; vendidos recentemente; feedbacks; drops com contagem e acesso antecipado; filtros por marca e tamanho.

### Fase 4 — Experiência (10/12/2026)
- Telas de confirmação próprias (cadastro, senha, encomenda, VIP, lista, aviso).
- WhatsApp obrigatório no cadastro; endereço completo pelo CEP.
- Coração animado, aviso com "Ver lista"/"Desfazer", carregamento com blocos.
- Busca com sugestões; galeria deslizável com tela cheia; barra fixa no celular.
- "Me avise quando chegar" + aba Avisos; botões "Avisar no WhatsApp" no painel.
- FAQ, Privacidade e Trocas, 404, produto inexistente, prévia de links, ícone de celular.

### Fase 5 — Dono edita os textos (10/12/2026)
- Aba **Textos** no painel: faixa do topo, loja física (endereço, horário), envio e pagamento do produto, FAQ (grupos e perguntas), privacidade e trocas, autenticidade e escala de condição. Tabela `site_pages`.
- E-mails de cadastro/senha em português, com a logo da marca no topo, enviados pelo Brevo (SMTP próprio).

### Fase 6 — Crescimento (10/12/2026)
- Testes completos no site publicado com a conta de dono (painel, formulários, botões de WhatsApp); corrigido: envio da lista travava sem foco na página, dono não conseguia apagar consultas/encomendas, consultas sem telefone sem botão de resposta.
- **Google:** página própria por peça (`p/<id>.html`), dados estruturados (Product e ClothingStore), sitemap e robots, gerados no deploy e diariamente.
- **Relatórios** no painel.
- **E-mail automático ao cliente** (Edge Function `avisar-cliente` + Brevo) quando o dono muda o status.
- **Tabelas oficiais** de New Balance, ASICS, Converse, Vans e New Era.
- **Domínio próprio:** script `tools/trocar-dominio.js` e passo a passo na documentação.

## Agora (próximos passos)

| # | Item | Quem | Observação |
|---|---|---|---|
| 1 | Preencher **Ajustes** no painel: WhatsApp da loja, desconto Pix, parcelas | Dono / RL DEV | Sem o WhatsApp, os botões de WhatsApp ficam escondidos |
| 2 | Cadastrar preços (ou "a partir de") nas peças | Dono | Decisão de 10/12/2026: manter "Sob consulta" até o dono definir |
| 4 | Revisar FAQ, Políticas, Autenticidade e Loja física no **painel → Textos** (prazos, frete, trocas, endereço, horário) | Dono | Textos padrão genéricos; já editáveis pelo dono |
| 5 | Preencher condição, itens inclusos e medidas das peças atuais | Dono | Campos novos estão vazios nos 17 produtos |
| 6 | Cadastrar feedbacks reais (com autorização dos clientes) | Dono | Página Feedbacks está vazia |
| 7 | Entrega ao dono (convites de Owner no GitHub e Supabase + Brevo no e-mail da loja) | RL DEV | Seguir `GUIA-ENTREGA-SITE.pdf` (passo 8 = Brevo) |
| 9 | Colar a **chave de API do Brevo** em Supabase → Edge Functions → Secrets (`BREVO_API_KEY`) | RL DEV | Sem ela, os e-mails automáticos não saem |
| 10 | Registrar o **domínio próprio** e rodar `tools/trocar-dominio.js` + passos da documentação (seção 8) | Rafael / RL DEV | Depois: enviar o sitemap no Google Search Console |
| 8 | Trocar o remetente dos e-mails para um e-mail da loja (ideal: domínio próprio com DKIM/DMARC) | Dono | Hoje: rafael.dark@hotmail.com, provisório |

## Depois (planejado)

- **Pagamento online** (Pix / Mercado Pago) com checkout, exigindo backend (Edge Function) e decisão do dono.
- **Mais tabelas de medidas:** Yeezy específico, Puma, marcas de roupa (Supreme, Corteiz, Stüssy) quando publicarem tabela oficial.
- **Relatórios avançados:** visitas por página (Google Analytics ou Plausible) no painel.

## Ideias (sem compromisso)

- Provador virtual por IA para roupas (adiado em 01/12/2026; licenças comerciais e custo por imagem).
- Programa "Venda sua peça" (consignação).
- Vídeos/reels na galeria do produto.
- Legit check externo (ex.: Entrupy) nas peças mais caras.

## Regras de coordenação

- Uma mudança = código + `DOCUMENTACAO.md` + este roadmap (+ `README.md` se mudar algo do dia a dia) no **mesmo commit**.
- Mudança de banco sempre no `supabase/schema.sql` (idempotente) e rodada no SQL Editor.
- Decisões importantes ficam registradas aqui com a data.

### Registro de decisões
- 01/12/2026 — Netlify descartada (convite de desenvolvedor exige plano pago) → GitHub Pages + Supabase.
- 01/12/2026 — Provador virtual adiado.
- 10/12/2026 — Contas criadas pela RL DEV em organizações próprias da loja (GitHub `advanced-style`, Supabase "advanced style"), para entrega por convite de Owner. Nome `advancedstyle` já existia no GitHub.
- 10/12/2026 — Integração GitHub do Supabase **não** será usada (atrapalha a transferência).
- 10/12/2026 — Edição dos e-mails do Supabase depende de SMTP próprio (exigência do Supabase). Escolhido: Brevo (grátis). Conta e remetente provisórios no e-mail da RL DEV (rafael.dark@hotmail.com); na entrega, o dono cria a conta dele e troca no Supabase.
- 10/12/2026 — E-mail automático via Edge Function chamada pelo banco (gatilho + `pg_net`), com envio pela API do Brevo; idempotente pela coluna `email_status`.
- 10/12/2026 — Tabelas de medidas só de páginas oficiais das marcas; sem tabela oficial acessível (Balenciaga, Supreme etc.) usa o modelo em branco que o dono preenche.
- 10/12/2026 — Textos que dependem das regras do dono ficam editáveis no painel; preços sem valor seguem "Sob consulta" até o dono definir; WhatsApp será preenchido pelo dono em Ajustes.

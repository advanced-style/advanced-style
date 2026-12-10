# Instruções do projeto — Site Advanced Style (RL DEV)

Antes de mudar qualquer coisa, leia:
- [ROADMAP.md](ROADMAP.md): visão do projeto (o raciocínio principal), o que está feito e o que vem agora.
- [DOCUMENTACAO.md](DOCUMENTACAO.md): páginas, funções, tabelas, links, integrações e convenções.

Regras:
- Toda mudança de código vem acompanhada, **no mesmo commit**, da atualização de `DOCUMENTACAO.md` e `ROADMAP.md` (e do `README.md` quando afetar o dia a dia do dono). Atualize a data no topo desses arquivos.
- Banco: mudanças só em `supabase/schema.sql`, de forma idempotente e com RLS; depois rodar o arquivo inteiro no SQL Editor do Supabase.
- Nunca colocar chave `secret`/`service_role`, senhas ou tokens no código.
- Depois de qualquer envio de formulário, mostrar tela de confirmação com `AS.done()`.
- Textos em português do Brasil. Autoria: **RL DEV · Soluções tecnológicas**.
- Teste local: `node tools/serve.js . 5174` (usa o banco real; apague dados de teste).

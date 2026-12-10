/* RL DEV · Soluções tecnológicas — Site Advanced Style
   Troca o endereço do site em todos os arquivos quando o domínio próprio estiver pronto.

   Uso:  node tools/trocar-dominio.js https://www.advancedstyle.com.br/
         node tools/trocar-dominio.js https://www.advancedstyle.com.br/ --aplicar

   Sem --aplicar, só mostra o que mudaria. Com --aplicar, grava os arquivos e cria o CNAME
   (arquivo que o GitHub Pages usa para o domínio próprio).
   Depois, siga os passos de "Domínio próprio" no DOCUMENTACAO.md (GitHub Pages, Supabase,
   modelos de e-mail no Supabase, segredo SITE_URL da função e Google Search Console). */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const novo = (process.argv[2] || "").trim();
const aplicar = process.argv.includes("--aplicar");
if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\/$/i.test(novo)) {
  console.error("Informe o novo endereço completo, com https:// e terminando em /\nEx.: node tools/trocar-dominio.js https://www.advancedstyle.com.br/");
  process.exit(1);
}

// Endereço atual: o que está em js/config.js (siteUrl)
const cfg = fs.readFileSync(path.join(ROOT, "js/config.js"), "utf8");
const atual = (cfg.match(/siteUrl:\s*"([^"]+)"/) || [])[1];
if (!atual) { console.error("Não achei siteUrl em js/config.js"); process.exit(1); }
if (atual === novo) { console.log("O site já usa " + novo); process.exit(0); }

const ARQUIVOS = [
  "js/config.js", "README.md", "DOCUMENTACAO.md",
  ...fs.readdirSync(ROOT).filter((f) => f.endsWith(".html") && !f.startsWith("GUIA-")),
  ...fs.readdirSync(path.join(ROOT, "supabase/emails")).map((f) => "supabase/emails/" + f)
];

let total = 0;
for (const rel of ARQUIVOS) {
  const f = path.join(ROOT, rel);
  if (!fs.existsSync(f)) continue;
  const s = fs.readFileSync(f, "utf8");
  const n = s.split(atual).length - 1;
  if (!n) continue;
  total += n;
  console.log(`${aplicar ? "trocado" : "trocaria"}: ${rel} (${n}x)`);
  if (aplicar) fs.writeFileSync(f, s.split(atual).join(novo));
}

const host = new URL(novo).host;
if (aplicar) fs.writeFileSync(path.join(ROOT, "CNAME"), host + "\n");
console.log(`\n${total} ocorrência(s) de ${atual} → ${novo}`);
console.log(aplicar ? `CNAME criado com ${host}.` : "Nada foi gravado. Rode de novo com --aplicar.");

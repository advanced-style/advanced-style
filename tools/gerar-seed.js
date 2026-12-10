// RL DEV · Soluções tecnológicas
// Gera supabase/seed.sql a partir de js/products.js (catálogo inicial).
// Uso: node tools/gerar-seed.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(root, "js/products.js"), "utf8");
const ctx = {};
vm.runInNewContext(src + "\nthis.PRODUCTS = PRODUCTS;", ctx);

const q = (v) => (v == null || v === "" ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const arr = (a) => `array[${(a || []).map(q).join(",")}]::text[]`;
const num = (v) => (v == null ? "null" : Number(v));

const rows = ctx.PRODUCTS.map((p, i) =>
  `(${q(p.id)}, ${q(p.brand)}, ${q(p.name)}, ${q(p.category)}, ${num(p.price)}, ${num(p.oldPrice)}, ${arr(p.sizes)}, ${q(p.badge)}, ${q(p.desc || "")}, ${q(p.ig)}, ${arr(p.images)}, ${i * 10})`
);

const sql = `-- Catálogo inicial (gerado de js/products.js). Rode depois do schema.sql.
-- Não sobrescreve produtos que já existem (seguro para rodar de novo).
insert into public.products (id, brand, name, category, price, old_price, sizes, badge, description, ig_url, images, sort_order) values
${rows.join(",\n")}
on conflict (id) do nothing;
`;
fs.writeFileSync(path.join(root, "supabase/seed.sql"), sql);
console.log(`seed.sql gerado com ${rows.length} produtos`);

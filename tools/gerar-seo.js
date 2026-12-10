/* RL DEV · Soluções tecnológicas — Site Advanced Style
   Gera os arquivos para o Google e para prévias de links, na pasta de publicação:
   - p/<id>.html  : uma página por produto (título, descrição, foto e dados estruturados já no HTML)
   - sitemap.xml  : lista de páginas para o Google
   - robots.txt   : regras para buscadores
   Uso: node tools/gerar-seo.js _site
   Roda no GitHub Actions a cada publicação (e uma vez por dia, para pegar produtos novos).
   Lê os produtos visíveis do Supabase com a chave PÚBLICA de js/config.js. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const OUT = path.resolve(process.argv[2] || "_site");
const ROOT = path.resolve(__dirname, "..");

// Lê js/config.js (window.AS_CONFIG) sem navegador
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/config.js"), "utf8"), ctx);
const CFG = ctx.window.AS_CONFIG || {};
const SITE = (CFG.siteUrl || "").replace(/\/?$/, "/");
if (!SITE.startsWith("http")) { console.error("Defina siteUrl em js/config.js"); process.exit(1); }

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const img = (name) => (/^https?:/.test(name || "") ? name : `${SITE}assets/products/${name}.jpg`);
const COND = { ds: "NewCondition", "como-novo": "UsedCondition", excelente: "UsedCondition", "muito-bom": "UsedCondition", bom: "UsedCondition" };

async function loadProducts() {
  if (!CFG.supabaseUrl || !CFG.supabaseAnonKey) return [];
  const url = `${CFG.supabaseUrl}/rest/v1/products?select=*&visible=eq.true&order=sort_order`;
  const res = await fetch(url, { headers: { apikey: CFG.supabaseAnonKey } });
  if (!res.ok) throw new Error(`Supabase respondeu ${res.status}`);
  return res.json();
}

function productLd(p, url) {
  const offer = {
    "@type": "Offer", url, priceCurrency: "BRL",
    availability: p.status === "vendido" ? "https://schema.org/SoldOut"
      : p.release_at && Date.parse(p.release_at) > Date.now() ? "https://schema.org/PreOrder"
      : p.availability === "encomenda" ? "https://schema.org/BackOrder" : "https://schema.org/InStock",
    seller: { "@type": "Organization", name: "Advanced Style" }
  };
  if (p.price != null) offer.price = Number(p.price).toFixed(2);
  if (p.condition && COND[p.condition]) offer.itemCondition = `https://schema.org/${COND[p.condition]}`;
  const ld = {
    "@context": "https://schema.org", "@type": "Product",
    name: `${p.brand} ${p.name}`, brand: { "@type": "Brand", name: p.brand },
    sku: p.id, url, image: (p.images || []).slice(0, 5).map(img),
    description: (p.description || `${p.brand} ${p.name} original, importado. Advanced Style, Vila Madalena, São Paulo.`).slice(0, 5000)
  };
  // O Google só aceita "offers" com preço; sem preço ("Sob consulta") o produto vai sem oferta
  if (offer.price) ld.offers = offer;
  return ld;
}

function productPage(tpl, p) {
  const url = `${SITE}p/${encodeURIComponent(p.id)}.html`;
  const title = `${p.brand} — ${p.name} | Advanced Style`;
  const price = p.price != null ? `R$ ${Number(p.price).toLocaleString("pt-BR")}` : "Sob consulta";
  const desc = `${p.brand} ${p.name} original. ${price}. ${p.status === "vendido" ? "Vendido — peça sob encomenda." : "Importado dos EUA, autenticidade garantida."} Loja física na Vila Madalena, SP.`;
  const cover = (p.images || [])[0] ? img(p.images[0]) : `${SITE}assets/lookbook/look-3.jpg`;
  let html = tpl;
  html = html.replace(/<head>/, `<head>\n<base href="../">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`);
  html = html.replace(/<meta property="og:type" content="[^"]*">/, `<meta property="og:type" content="product">`);
  html = html.replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(`${p.brand} — ${p.name}`)}">`);
  html = html.replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`);
  html = html.replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${esc(cover)}">`);
  html = html.replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${esc(url)}">\n<link rel="canonical" href="${esc(url)}">\n<script type="application/ld+json">${JSON.stringify(productLd(p, url)).replace(/</g, "\\u003c")}</script>`);
  html = html.replace(/<body data-page="produto">/, `<body data-page="produto" data-id="${esc(p.id)}">`);
  return html;
}

(async () => {
  const tpl = fs.readFileSync(path.join(ROOT, "produto.html"), "utf8");
  let products = [];
  try { products = await loadProducts(); } catch (e) { console.warn("Sem produtos do banco:", e.message); }
  fs.mkdirSync(path.join(OUT, "p"), { recursive: true });
  for (const p of products) fs.writeFileSync(path.join(OUT, "p", `${p.id}.html`), productPage(tpl, p));

  const today = new Date().toISOString().slice(0, 10);
  const pages = [
    ["", "daily", "1.0"], ["loja.html", "daily", "0.9"], ["loja.html?cat=tenis", "daily", "0.8"], ["loja.html?cat=roupas", "daily", "0.8"],
    ["loja.html?cat=bones", "weekly", "0.7"], ["loja.html?cat=kits", "weekly", "0.7"], ["encomenda.html", "monthly", "0.7"],
    ["autenticidade.html", "monthly", "0.6"], ["feedbacks.html", "weekly", "0.6"], ["faq.html", "monthly", "0.5"], ["politicas.html", "yearly", "0.3"]
  ].map(([u, f, pr]) => `  <url><loc>${esc(SITE + u)}</loc><lastmod>${today}</lastmod><changefreq>${f}</changefreq><priority>${pr}</priority></url>`);
  const prodUrls = products.map((p) => `  <url><loc>${esc(`${SITE}p/${encodeURIComponent(p.id)}.html`)}</loc><lastmod>${(p.updated_at || p.created_at || today).slice(0, 10)}</lastmod><changefreq>weekly</changefreq><priority>${p.status === "vendido" ? "0.4" : "0.8"}</priority></url>`);
  fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages, ...prodUrls].join("\n")}\n</urlset>\n`);

  fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: ${new URL(SITE).pathname}admin.html\nDisallow: ${new URL(SITE).pathname}conta.html\n\nSitemap: ${SITE}sitemap.xml\n`);
  console.log(`SEO: ${products.length} páginas de produto, sitemap com ${pages.length + prodUrls.length} endereços (${SITE})`);
})();

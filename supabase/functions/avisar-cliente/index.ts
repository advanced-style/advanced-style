// RL DEV · Soluções tecnológicas — Site Advanced Style
// Edge Function "avisar-cliente": manda e-mail ao cliente quando o dono muda o status
// de uma consulta (inquiries), de uma encomenda (requests) ou marca um aviso de reposição
// (alerts) como avisado. Chamada pelos gatilhos do banco (supabase/schema.sql) com { table, id }.
//
// Segurança: a função não confia no corpo da chamada. Ela lê a linha no banco com a chave
// interna do Supabase e só envia se o status atual ainda não foi avisado (coluna email_status).
// Chamar de novo não envia de novo.
//
// Segredos (Edge Functions → Secrets): BREVO_API_KEY (chave de API do Brevo),
// SENDER_EMAIL (remetente verificado no Brevo), SITE_URL (endereço do site, termina com /).
// SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY já existem em toda Edge Function.

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const BREVO = Deno.env.get("BREVO_API_KEY") || "";
const SENDER = Deno.env.get("SENDER_EMAIL") || "";
const SITE = (Deno.env.get("SITE_URL") || "https://advanced-style.github.io/advanced-style/").replace(/\/?$/, "/");

const db = (path: string, init: RequestInit = {}) =>
  fetch(`${SB_URL}/rest/v1/${path}`, { ...init, headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json", ...(init.headers || {}) } });
const one = async (path: string) => { const r = await db(path); const j = await r.json(); return Array.isArray(j) ? j[0] : null; };
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const first = (n: string) => (n || "").trim().split(/\s+/)[0] || "";

function layout(title: string, html: string, btn?: { label: string; url: string }) {
  return `<div style="background:#f4f3f1;padding:32px 16px;font-family:Helvetica,Arial,sans-serif;color:#0a0a0a">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;padding:40px 32px;text-align:center">
    <img src="${SITE}assets/email/logo.png" width="200" height="65" alt="ADVANCED Style" style="display:block;margin:0 auto;border:0;width:200px;height:auto">
    <h1 style="font-size:22px;text-transform:uppercase;letter-spacing:-.5px;margin:32px 0 12px">${title}</h1>
    <div style="font-size:15px;line-height:1.6;color:#444;margin:0 0 28px">${html}</div>
    ${btn ? `<a href="${btn.url}" style="display:inline-block;background:#0a0a0a;color:#ffffff;text-decoration:none;font-size:13px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;padding:16px 32px">${btn.label}</a>` : ""}
    <p style="font-size:12px;line-height:1.6;color:#8a8a8a;margin:28px 0 0">Dúvidas? Responda este e-mail ou fale com a gente pelo WhatsApp ou Instagram @advanced.style.</p>
  </div>
  <p style="max-width:520px;margin:16px auto 0;font-size:11px;color:#8a8a8a;text-align:center">Advanced Style · Vila Madalena, São Paulo · @advanced.style</p>
</div>`;
}

const itemsList = (items: any[]) => `<ul style="text-align:left;padding-left:20px;margin:12px 0">${(items || []).map((i) => `<li>${esc(i.brand)} — ${esc(i.name || i.id)}${i.size ? ` (tam. ${esc(i.size)})` : ""}</li>`).join("")}</ul>`;

// Monta o e-mail de cada situação. Status sem e-mail = null.
function build(table: string, row: any, name: string, product?: any) {
  const oi = `Olá${first(name) ? ", " + esc(first(name)) : ""}!`;
  if (table === "inquiries") {
    const M: Record<string, [string, string, string]> = {
      respondido: ["Respondemos sua consulta", "Recebemos sua lista e já respondemos pelo canal que você usou (WhatsApp ou Instagram). Confira lá:", "Ver minhas consultas"],
      vendido: ["Compra confirmada", "Sua compra foi confirmada. Obrigado por comprar com a Advanced Style! Em breve combinamos os detalhes de entrega ou retirada.", "Ver minha conta"],
      cancelado: ["Consulta encerrada", "Encerramos esta consulta. Se ainda tiver interesse em alguma peça, é só falar com a gente.", "Ver novidades"]
    };
    const m = M[row.status]; if (!m) return null;
    return { subject: `${m[0]} · Advanced Style`, html: layout(m[0], `<p>${oi} ${m[1]}</p>${itemsList(row.items)}`, { label: m[2], url: SITE + (row.status === "cancelado" ? "loja.html" : "conta.html") }) };
  }
  if (table === "requests") {
    const M: Record<string, [string, string]> = {
      buscando: ["Estamos buscando sua peça", "Já começamos a procurar com nossos fornecedores nos EUA e no Japão. Assim que encontrarmos, enviamos valor, prazo e fotos."],
      encontrado: ["Encontramos sua peça!", "Boa notícia: encontramos a peça que você pediu. Vamos te chamar com valor, prazo e fotos. Se preferir, fale com a gente agora."],
      concluido: ["Encomenda concluída", "Sua encomenda foi concluída. Obrigado pela confiança na Advanced Style!"],
      cancelado: ["Encomenda encerrada", "Não foi possível seguir com esta encomenda agora. Se quiser, faça um novo pedido ou fale com a gente."]
    };
    const m = M[row.status]; if (!m) return null;
    const what = `<p style="margin-top:12px"><b>${esc(row.item)}</b>${row.size ? ` · tam. ${esc(row.size)}` : ""}</p>`;
    return { subject: `${m[0]} · Advanced Style`, html: layout(m[0], `<p>${oi} ${m[1]}</p>${what}`, { label: "Acompanhar na minha conta", url: SITE + "conta.html" }) };
  }
  if (table === "alerts") {
    if (!row.notified) return null;
    const pname = product ? `${product.brand} — ${product.name}` : "a peça que você pediu";
    const url = product ? `${SITE}p/${encodeURIComponent(product.id)}.html` : SITE + "loja.html";
    return { subject: "Chegou! · Advanced Style", html: layout("Chegou!", `<p>${oi} Você pediu para avisar quando chegasse:</p><p style="margin-top:12px"><b>${esc(pname)}</b>${row.size ? ` · tam. ${esc(row.size)}` : ""}</p><p style="margin-top:12px">As peças são exclusivas e saem rápido. Garanta a sua:</p>`, { label: "Ver a peça", url }) };
  }
  return null;
}

Deno.serve(async (req) => {
  try {
    const { table, id } = await req.json().catch(() => ({}));
    if (!["inquiries", "requests", "alerts"].includes(table) || !id) return new Response("ignorado", { status: 400 });
    const row = await one(`${table}?id=eq.${encodeURIComponent(id)}&select=*`);
    if (!row) return new Response("não encontrado", { status: 404 });
    const key = table === "alerts" ? (row.notified ? "avisado" : "") : row.status;
    if (!key || row.email_status === key) return new Response("nada a enviar");

    // Destinatário: e-mail da conta do cliente ou o contato digitado (se for e-mail)
    const prof = row.user_id ? await one(`profiles?id=eq.${row.user_id}&select=email,full_name`) : null;
    const email = prof?.email || (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.contact || "") ? row.contact : "");
    const name = prof?.full_name || row.name || "";
    const product = table === "alerts" && row.product_id ? await one(`products?id=eq.${encodeURIComponent(row.product_id)}&select=id,brand,name`) : null;
    const mail = build(table, row, name, product);
    if (!email || !mail) {
      await db(`${table}?id=eq.${row.id}`, { method: "PATCH", body: JSON.stringify({ email_status: key }) });
      return new Response("sem e-mail para este caso");
    }
    if (!BREVO || !SENDER) return new Response("BREVO_API_KEY/SENDER_EMAIL não configurados", { status: 500 });

    const r = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": BREVO, "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: "Advanced Style", email: SENDER }, to: [{ email, name: name || undefined }], subject: mail.subject, htmlContent: mail.html })
    });
    if (!r.ok) return new Response("Brevo: " + (await r.text()), { status: 502 });
    await db(`${table}?id=eq.${row.id}`, { method: "PATCH", body: JSON.stringify({ email_status: key }) });
    return new Response("enviado");
  } catch (e) {
    return new Response("erro: " + (e as Error).message, { status: 500 });
  }
});

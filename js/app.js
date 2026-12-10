/* RL DEV · Soluções tecnológicas — Site Advanced Style */
/* ADVANCED STYLE — comportamento compartilhado entre as páginas */
(function () {
  const IMG = (name) => (/^https?:|^data:/.test(name || "") ? name : `assets/products/${name}.jpg`);
  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const fmt = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const fmt2 = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2 });
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const settings = () => window.ASDB?.state.settings || { whatsapp: "", pix_discount: 0, installments: 10, early_access_hours: 24 };
  const dropOf = (p) => (window.ASDB ? ASDB.dropState(p) : { upcoming: false, canBuy: true });
  // Link público da peça: página própria (p/<id>.html), gerada na publicação, com prévia de foto no WhatsApp
  const SITE_URL = (window.AS_CONFIG && AS_CONFIG.siteUrl) || new URL(".", location.href).href;
  const pageUrl = (p) => `${SITE_URL}p/${encodeURIComponent(p.id)}.html`;
  // Dados estruturados (schema.org) para o Google
  function setLd(id, data) {
    let s = document.getElementById(id);
    if (!s) { s = document.createElement("script"); s.type = "application/ld+json"; s.id = id; document.head.appendChild(s); }
    s.textContent = JSON.stringify(data).replace(/</g, "\\u003c");
  }
  function setMeta(sel, attr, val) { let m = document.head.querySelector(sel); if (!m) { m = document.createElement(sel.startsWith("link") ? "link" : "meta"); const [, k, v] = sel.match(/\[(\w+)="([^"]+)"\]/); m.setAttribute(k, v); document.head.appendChild(m); } m.setAttribute(attr, val); }

  const ICON = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6-8 11-8 11z"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2"/></svg>',
    ig: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M20.5 11.6a8.5 8.5 0 01-12.6 7.5L3.5 20.5l1.4-4.2A8.5 8.5 0 1120.5 11.6z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8c-1-.4-2.2-1.6-2.7-2.7l.8-1-1-2z"/></svg>',
    ruler: '<svg viewBox="0 0 24 24"><path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/></svg>'
  };

  /* Condição da peça (escala usada no painel e na página do produto) */
  const CONDITIONS = {
    "ds": { label: "Novo (DS)", text: "Nunca usado, sem sinais de prova. “DS” (deadstock) significa peça zerada, como saiu da fábrica." },
    "como-novo": { label: "Como novo", text: "Usado poucas vezes ou só provado. Sem marcas visíveis de uso." },
    "excelente": { label: "Excelente", text: "Pouco uso. Sinais muito leves, que só aparecem de perto." },
    "muito-bom": { label: "Muito bom", text: "Uso moderado, peça bem cuidada. Sinais leves de uso em sola, tecido ou acabamento." },
    "bom": { label: "Bom", text: "Sinais de uso visíveis que não comprometem a estética nem o uso. Detalhes descritos na descrição." }
  };
  const INCLUDED = ["Caixa original", "Nota fiscal / recibo", "Etiquetas originais", "Cadarço extra", "Papel de seda / embalagem", "Dust bag", "Certificado / legit check"];

  const LOGO = (cls = "") =>
    `<a href="index.html" class="logo ${cls}" aria-label="Advanced Style — início"><span class="logo-adv">Advanced</span><span class="logo-style">Style</span></a>`;

  /* ---------- Carregamento (blocos cinza enquanto o banco responde) ---------- */
  const SK_CARD = `<div class="card sk"><div class="img"></div><div class="info"><i></i><i></i><i class="s"></i></div></div>`;
  [["novidades", 4], ["shop-grid", 8], ["related", 4]].forEach(([id, n]) => { const el = document.getElementById(id); if (el && !el.children.length) el.innerHTML = SK_CARD.repeat(n); });
  const pdpEl = document.getElementById("pdp");
  if (pdpEl && !pdpEl.children.length) pdpEl.innerHTML = `<div class="sk sk-gal"></div><div class="sk-info"><i class="s"></i><i class="l"></i><i></i><i class="s"></i><i class="b"></i><i class="b"></i></div>`;

  const waLink = (msg) => {
    const n = (settings().whatsapp || "").replace(/\D/g, "");
    return n ? `https://wa.me/${n}?text=${encodeURIComponent(msg)}` : "";
  };

  /* ---------- Preço ---------- */
  function priceHTML(p, full = false) {
    if (p.price == null) return `<div class="price"><span class="consult">Sob consulta</span></div>`;
    const s = settings();
    const old = p.oldPrice ? `<s>${fmt(p.oldPrice)}</s>` : "";
    const pix = s.pix_discount > 0 ? `<div class="pix"><b>${fmt(p.price * (1 - s.pix_discount / 100))}</b> no Pix${full ? ` <span>(${Number(s.pix_discount)}% de desconto)</span>` : ""}</div>` : "";
    const n = Number(s.installments) || 1;
    const inst = n > 1 ? `<div class="inst">${s.pix_discount > 0 ? "ou " : ""}${n}x de ${fmt2(p.price / n)} sem juros</div>` : "";
    const from = p.priceFrom ? `<small class="from">a partir de</small> ` : "";
    return `<div class="price">${from}${old}${fmt(p.price)}</div>${pix}${inst}`;
  }

  /* ---------- Lista de interesse (localStorage + conta) ---------- */
  const KEY = "as_lista";
  const getList = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const setList = (l, sync = true) => { localStorage.setItem(KEY, JSON.stringify(l)); renderDrawer(); updateCount(); if (sync) syncList(l); };
  async function syncList(l) {
    const st = window.ASDB?.state; if (!st?.online || !st.user) return;
    const uid = st.user.id;
    await st.sb.from("wishlist_items").delete().eq("user_id", uid);
    if (l.length) await st.sb.from("wishlist_items").insert(l.map((i) => ({ user_id: uid, product_id: i.id, size: i.size || "" })));
  }
  async function pullList() {
    const st = window.ASDB?.state; if (!st?.online || !st.user) return;
    const { data } = await st.sb.from("wishlist_items").select("product_id,size").order("created_at");
    const merged = getList();
    (data || []).forEach((r) => { if (!merged.some((i) => i.id === r.product_id)) merged.push({ id: r.product_id, size: r.size }); });
    const valid = merged.filter((i) => byId(i.id));
    setList(valid, false);
    if (valid.length !== (data || []).length) syncList(valid);
  }
  const inList = (id) => getList().some((i) => i.id === id);
  const openDrawer = () => { document.body.classList.add("drawer-open"); renderDrawer(); };
  function pulseCount() {
    document.querySelectorAll("[data-count]").forEach((c) => { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); });
  }
  function addToList(id, size, quiet) {
    const l = getList().filter((i) => i.id !== id);
    l.push({ id, size: size || "" });
    setList(l); pulseCount();
    if (!quiet) toast(`Salvo na sua lista${size ? " · tam. " + size : ""}`, { label: "Ver lista", fn: openDrawer });
  }
  function toggleList(id, btn) {
    if (btn) { btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop"); }
    if (inList(id)) {
      const before = getList();
      setList(before.filter((i) => i.id !== id));
      toast("Removido da lista", { label: "Desfazer", fn: () => { setList(before); pulseCount(); } });
    } else addToList(id);
  }
  function updateCount() {
    const n = getList().length;
    document.querySelectorAll("[data-count]").forEach((el) => (el.textContent = n || ""));
    document.querySelectorAll(".fav[data-id]").forEach((b) => b.classList.toggle("on", inList(b.dataset.id)));
  }

  /* ---------- Card ---------- */
  const shortDate = (t) => new Date(t).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  function card(p) {
    const alt = p.images[1] ? `<img class="alt" src="${IMG(p.images[1])}" alt="" loading="lazy">` : "";
    const d = dropOf(p);
    const st = p.status === "vendido" ? "Vendido" : p.status === "reservado" ? "Reservado" : "";
    const label = st || (d.upcoming ? `Drop ${shortDate(d.at)}` : p.promo ? "Promo" : p.badge);
    const cls = st ? "dark" : d.upcoming ? "drop" : ["Raro", "1/1", "Top 5", "Promo"].includes(label) ? "red" : "";
    const badge = label ? `<span class="badge ${cls}">${esc(label)}</span>` : "";
    const tags = [p.availability === "encomenda" ? `Encomenda${p.leadTime ? " · " + esc(p.leadTime) : ""}` : (p.status === "disponivel" ? "Pronta entrega" : ""),
      p.condition && CONDITIONS[p.condition] ? CONDITIONS[p.condition].label : ""].filter(Boolean);
    return `<a class="card ${p.status === "vendido" ? "sold" : ""}" href="produto.html?id=${encodeURIComponent(p.id)}">
      <div class="img">${badge}
        <button class="fav" data-id="${esc(p.id)}" aria-label="Adicionar à lista">${ICON.heart}</button>
        <img src="${IMG(p.images[0])}" alt="${esc(p.brand + " " + p.name)}" loading="lazy">${alt}
        <div class="quick">Ver detalhes</div>
      </div>
      <div class="info"><div class="brand">${esc(p.brand)}</div><div class="name">${esc(p.name)}</div>${priceHTML(p)}
        ${tags.length ? `<div class="card-tags">${tags.map((t) => `<span>${t}</span>`).join("")}</div>` : ""}</div>
    </a>`;
  }

  /* ---------- Header / footer / drawer ---------- */
  function shell() {
    // Descrições da escala de condição editadas pelo dono (painel → Textos → Autenticidade)
    const co = ASCONTENT.get("autenticidade").conditions || {};
    for (const k in co) if (CONDITIONS[k] && co[k] && String(co[k]).trim()) CONDITIONS[k].text = co[k];
    const page = document.body.dataset.page;
    const active = (k) => (page === k ? "active" : "");
    const brandLinks = (arr) => arr.map((b) => `<li><a href="loja.html?q=${encodeURIComponent(b)}">${b}</a></li>`).join("");
    const s = settings();

    const promos = window.ASDB ? ASDB.activePromos().map((pr) => `${esc(pr.title)} · ${Number(pr.percent)}% OFF`) : [];
    const announce = `<div class="announce"><div class="announce-track">${
      Array(2).fill([...promos,
        ...ASCONTENT.get("loja").announce.map(esc),
        s.pix_discount > 0 ? `${Number(s.pix_discount)}% de desconto no Pix` : "Atendimento via WhatsApp e Instagram"
      ].map((t) => `<span>${t}</span>`).join("")).join("")
    }</div></div>`;

    const header = `<header class="site"><div class="wrap hdr">
      <nav class="main">
        <div><a href="loja.html" class="${active("loja")}">Novidades</a></div>
        <div><a href="loja.html?cat=tenis">Tênis</a>
          <div class="mega"><div class="wrap mega-grid">
            <div><h5>Jordan</h5><ul>${brandLinks(["Travis Scott", "Black Phantom", "Shy Pink", "Fragment"])}</ul></div>
            <div><h5>Adidas</h5><ul>${brandLinks(["Jellyfish", "Pharrell"])}</ul></div>
            <div><h5>Luxo</h5><ul>${brandLinks(["Maison Mihara", "Balenciaga", "Prada"])}</ul></div>
            <div><h5>Ver</h5><ul><li><a href="loja.html?cat=tenis">Todos os tênis</a></li><li><a href="loja.html">Todos os produtos</a></li><li><a href="encomenda.html">Encomendar um par</a></li></ul></div>
            <a class="mega-feat" href="produto.html?id=travis-scott-jordan-1-low-black-phantom"><img src="${IMG("ts-black-phantom-1")}" alt=""><span>Black Phantom →</span></a>
          </div></div>
        </div>
        <div><a href="loja.html?cat=roupas">Roupas</a></div>
        <div><a href="loja.html?cat=bones">Bonés</a></div>
        <div><a href="loja.html?cat=kits">Kits</a></div>
        <div><a href="encomenda.html" class="${active("encomenda")}">Encomendas</a></div>
      </nav>
      ${LOGO()}
      <div class="icons">
        <button class="menu-btn" data-menu aria-label="Menu">${ICON.menu}</button>
        <button data-search aria-label="Buscar">${ICON.search}</button>
        <a class="hide-m" href="${STORE.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${ICON.ig}</a>
        <a href="conta.html" class="${active("conta")}" aria-label="Minha conta">${ICON.user}</a>
        <button data-drawer aria-label="Minha lista">${ICON.bag}<i class="count" data-count></i></button>
      </div>
    </div>
    <div class="search-bar"><div class="wrap"><form action="loja.html"><input name="q" placeholder="Buscar por marca ou produto…" autocomplete="off"><button class="btn btn-solid">Buscar</button></form></div></div>
    </header>
    <div class="mobile-nav"><button class="close" data-menu aria-label="Fechar">×</button>
      <a href="loja.html">Novidades</a><a href="loja.html?cat=tenis">Tênis</a><a href="loja.html?cat=roupas">Roupas</a>
      <a href="loja.html?cat=bones">Bonés</a><a href="loja.html?cat=kits">Kits</a><a href="encomenda.html">Encomendas</a>
      <a href="feedbacks.html">Feedbacks</a><a href="autenticidade.html">Autenticidade</a><a href="faq.html">Dúvidas</a>
      <a href="conta.html">Minha conta</a><a href="${STORE.instagram}" target="_blank" rel="noopener">Instagram</a></div>`;

    const wa = waLink("Olá! Vim pelo site da Advanced Style e gostaria de ajuda.");
    const footer = `<footer class="site"><div class="wrap">
      <div class="ft">
        <div>${LOGO("inverse")}<p>Streetwear e grifes importadas direto dos EUA e Japão. Peças exclusivas, limitadas e com autenticidade garantida.</p></div>
        <div><h6>Loja</h6><ul><li><a href="loja.html">Novidades</a></li><li><a href="loja.html?cat=tenis">Tênis</a></li><li><a href="loja.html?cat=roupas">Roupas</a></li><li><a href="loja.html?cat=bones">Bonés</a></li><li><a href="loja.html?cat=kits">Kits</a></li><li><a href="encomenda.html">Encomendas</a></li></ul></div>
        <div><h6>Atendimento</h6><ul>${wa ? `<li><a href="${wa}" target="_blank" rel="noopener">WhatsApp</a></li>` : ""}<li><a href="${STORE.dm}" target="_blank" rel="noopener">Falar no Instagram</a></li><li><a href="faq.html">Perguntas frequentes</a></li><li><a href="autenticidade.html">Autenticidade</a></li><li><a href="feedbacks.html">Feedbacks</a></li><li><a href="politicas.html#trocas">Trocas e devoluções</a></li><li><a href="index.html#loja-fisica">Loja física</a></li><li><a href="conta.html">Minha conta</a></li></ul></div>
        <div><h6>Siga</h6><ul><li><a href="${STORE.instagram}" target="_blank" rel="noopener">${STORE.handle}</a></li><li>${esc(ASCONTENT.get("loja").city)}</li><li><a href="index.html#vip">Lista VIP</a></li></ul></div>
      </div>
      <div class="ft-bottom"><span>© ${new Date().getFullYear()} Advanced Style. Todos os direitos reservados. · Desenvolvido por RL DEV</span><span><a href="politicas.html">Privacidade</a> · EUA → Brasil</span></div>
    </div></footer>`;

    const drawer = `<div class="drawer-bg" data-drawer></div>
      <aside class="drawer" aria-label="Minha lista">
        <div class="drawer-head"><h4>Minha lista</h4><button data-drawer aria-label="Fechar">×</button></div>
        <div class="drawer-body"></div>
        <div class="drawer-foot">
          <p>As peças são exclusivas. Envie sua lista para confirmar disponibilidade, tamanho e forma de pagamento.</p>
          ${wa ? `<button class="btn btn-wa" data-send="whatsapp">${ICON.wa} Enviar lista pelo WhatsApp</button>` : ""}
          <button class="btn ${wa ? "btn-outline" : "btn-red"}" data-send="instagram">${ICON.ig.replace("<svg", '<svg style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.6"')} Enviar pelo Instagram</button>
        </div>
      </aside><div class="toast"></div>
      ${wa && page !== "admin" ? `<a class="wa-float" href="${wa}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">${ICON.wa}<span>Fale com a gente</span></a>` : ""}
      <div class="modal-sg" id="sg-modal" hidden><div class="sg-box" role="dialog" aria-modal="true" aria-label="Guia de tamanhos"><button class="sg-x" data-sg-close aria-label="Fechar">×</button><div id="sg-body"></div></div></div>`;

    document.body.insertAdjacentHTML("afterbegin", announce + header);
    document.body.insertAdjacentHTML("beforeend", footer + drawer);

    document.addEventListener("click", (e) => {
      const fav = e.target.closest(".fav[data-id]");
      if (fav) { e.preventDefault(); toggleList(fav.dataset.id, fav); return; }
      if (e.target.closest("[data-drawer]")) { if (document.body.classList.toggle("drawer-open")) renderDrawer(); }
      if (e.target.closest("[data-menu]")) document.querySelector(".mobile-nav").classList.toggle("open");
      if (e.target.closest("[data-search]")) {
        const sb = document.querySelector(".search-bar"); sb.classList.toggle("open");
        if (sb.classList.contains("open")) sb.querySelector("input").focus();
      }
      const rm = e.target.closest("[data-remove]");
      if (rm) { const before = getList(); setList(before.filter((i) => i.id !== rm.dataset.remove)); toast("Peça removida", { label: "Desfazer", fn: () => setList(before) }); }
      const send = e.target.closest("[data-send]");
      if (send) sendList(send.dataset.send);
      if (e.target.closest("[data-sg-close]") || e.target.id === "sg-modal") document.getElementById("sg-modal").hidden = true;
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { const m = document.getElementById("sg-modal"); if (m) m.hidden = true; } });
    renderDrawer(); updateCount();
    searchSuggest();
  }

  /* ---------- Busca com sugestões ---------- */
  function searchSuggest() {
    const form = document.querySelector(".search-bar form"); if (!form) return;
    const inp = form.querySelector("input");
    form.insertAdjacentHTML("beforeend", `<div class="sugg" hidden></div>`);
    const box = form.querySelector(".sugg");
    const norm = (x) => String(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const draw = () => {
      const q = norm(inp.value.trim());
      if (q.length < 2) { box.hidden = true; return; }
      const brands = [...new Set([...BRANDS, ...PRODUCTS.map((p) => p.brand)])].filter((b) => norm(b).includes(q)).slice(0, 4);
      const prods = PRODUCTS.filter((p) => norm(`${p.brand} ${p.name}`).includes(q)).sort((a, b) => (a.status === "vendido") - (b.status === "vendido")).slice(0, 6);
      box.innerHTML = (brands.length ? `<div class="sugg-h">Marcas</div>${brands.map((b) => `<a class="sugg-b" href="loja.html?q=${encodeURIComponent(b)}">${esc(b)}</a>`).join("")}` : "")
        + (prods.length ? `<div class="sugg-h">Peças</div>${prods.map((p) => `<a class="sugg-p" href="produto.html?id=${encodeURIComponent(p.id)}"><img src="${IMG(p.images[0])}" alt=""><span><b>${esc(p.brand)}</b>${esc(p.name)}</span><small>${p.status === "vendido" ? "Vendido" : p.price == null ? "Sob consulta" : fmt(p.price)}</small></a>`).join("")}` : "")
        + (prods.length || brands.length ? `<a class="sugg-all" href="loja.html?q=${encodeURIComponent(inp.value.trim())}">Ver todos os resultados para “${esc(inp.value.trim())}” →</a>`
          : `<div class="sugg-none">Nada encontrado para “${esc(inp.value.trim())}”. <a href="encomenda.html?item=${encodeURIComponent(inp.value.trim())}">Peça sob encomenda →</a></div>`);
      box.hidden = false;
    };
    inp.addEventListener("input", draw);
    inp.addEventListener("focus", draw);
    inp.addEventListener("keydown", (e) => { if (e.key === "Escape") { box.hidden = true; inp.blur(); } });
    document.addEventListener("click", (e) => { if (!form.contains(e.target)) box.hidden = true; });
  }

  function renderDrawer() {
    const body = document.querySelector(".drawer-body"); if (!body) return;
    const l = getList();
    body.innerHTML = l.length ? l.map((i) => {
      const p = byId(i.id); if (!p) return "";
      return `<div class="d-item"><a href="produto.html?id=${encodeURIComponent(p.id)}"><img src="${IMG(p.images[0])}" alt=""></a>
        <div><b>${esc(p.brand)}</b><span>${esc(p.name)}</span><small>${i.size ? "Tamanho: " + esc(i.size) + " · " : ""}${p.price == null ? "Sob consulta" : fmt(p.price)}</small></div>
        <button data-remove="${esc(p.id)}">Remover</button></div>`;
    }).join("") : `<p class="empty">Sua lista está vazia.<br><br><a class="btn btn-outline" href="loja.html">Ver produtos</a></p>`;
  }

  async function sendList(channel = "instagram") {
    const l = getList();
    const txt = l.length
      ? "Olá! Tenho interesse nestas peças do site:\n" + l.map((i) => { const p = byId(i.id); return p ? `• ${p.brand} — ${p.name}${i.size ? " (tam. " + i.size + ")" : ""}\n  ${pageUrl(p)}` : ""; }).join("\n")
      : "Olá! Vim pelo site e gostaria de mais informações.";
    const st = window.ASDB?.state;
    if (l.length && st?.online && st.user) st.sb.from("inquiries").insert({ user_id: st.user.id, channel, items: l.map((i) => { const p = byId(i.id); return { id: i.id, size: i.size, brand: p?.brand, name: p?.name, price: p?.price ?? null }; }) }).then(() => {});
    let copied = false;
    if (channel === "whatsapp") window.open(waLink(txt), "_blank", "noopener");
    else {
      // Copia a lista (com limite de tempo: em alguns navegadores a cópia fica esperando e travaria a tela)
      try { copied = await Promise.race([navigator.clipboard.writeText(txt).then(() => true), new Promise((r) => setTimeout(() => r(false), 800))]); } catch { copied = false; }
      setTimeout(() => window.open(STORE.dm, "_blank", "noopener"), 400);
    }
    if (!l.length) return;
    done(".drawer-body", { icon: "check", eyebrow: channel === "whatsapp" ? "WhatsApp" : "Instagram",
      title: "Lista pronta para enviar",
      text: channel === "whatsapp"
        ? "Abrimos o WhatsApp da loja com a sua lista já escrita. É só tocar em enviar."
        : (copied ? "Sua lista foi <b>copiada</b>. Na conversa do Instagram que abrimos, toque e segure no campo de mensagem e escolha <b>Colar</b>." : "Abrimos a conversa com a loja no Instagram. Conte quais peças você quer."),
      steps: ["A equipe confirma disponibilidade, tamanho e valor.", "Você combina pagamento e entrega (ou retirada na Vila Madalena)."],
      actions: [{ label: "Continuar vendo peças", onClick: () => { document.body.classList.remove("drawer-open"); renderDrawer(); } },
        ...(window.ASDB?.state.user ? [{ label: "Ver minhas consultas", href: "conta.html" }] : [])],
      foot: window.ASDB?.state.user ? "" : "Dica: com uma conta, suas listas e consultas ficam salvas." });
  }

  let tt;
  function toast(msg, action) {
    const t = document.querySelector(".toast"); if (!t) return;
    t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ""}`;
    t.classList.toggle("act", !!action);
    if (action) t.querySelector("button").onclick = () => { t.classList.remove("show"); action.fn(); };
    t.classList.add("show");
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), action ? 4500 : 2600);
  }

  /* ---------- Tela de confirmação (substitui o formulário depois de enviar) ---------- */
  const DONE_ICON = {
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/></svg>',
    check: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7L12 17.3 5.7 21l1.7-7L2 9.2l7.1-.6z"/></svg>',
    box: '<svg viewBox="0 0 24 24"><path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/></svg>'
  };
  // done(container, { icon, eyebrow, title, text (HTML), steps: [], actions: [{label, href|onClick, cls}] })
  function done(el, o) {
    if (typeof el === "string") el = document.querySelector(el);
    el.innerHTML = `<div class="done" role="status" aria-live="polite">
      <div class="done-ic ${o.icon === "mail" ? "" : "ok"}">${DONE_ICON[o.icon || "check"]}</div>
      ${o.eyebrow ? `<span class="eyebrow">${o.eyebrow}</span>` : ""}
      <h2>${o.title}</h2>
      ${o.text ? `<p class="done-txt">${o.text}</p>` : ""}
      ${o.steps?.length ? `<ol class="done-steps">${o.steps.map((x) => `<li>${x}</li>`).join("")}</ol>` : ""}
      <div class="done-act">${(o.actions || []).map((a, i) => a.href
        ? `<a class="btn ${a.cls || (i ? "btn-outline" : "btn-solid")}" href="${a.href}" ${/^https?:/.test(a.href) ? 'target="_blank" rel="noopener"' : ""}>${a.label}</a>`
        : `<button type="button" class="btn ${a.cls || (i ? "btn-outline" : "btn-solid")}" data-done="${i}">${a.label}</button>`).join("")}</div>
      ${o.foot ? `<p class="done-foot">${o.foot}</p>` : ""}
    </div>`;
    el.querySelectorAll("[data-done]").forEach((b) => b.addEventListener("click", () => o.actions[+b.dataset.done].onClick(b)));
    const top = el.getBoundingClientRect().top + scrollY - 140;
    if (scrollY > top) scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    el.querySelector(".done h2").setAttribute("tabindex", "-1"); el.querySelector(".done h2").focus({ preventScroll: true });
  }

  /* ---------- Máscaras ---------- */
  const digits = (v) => String(v || "").replace(/\D/g, "");
  const maskPhone = (v) => { const d = digits(v).slice(0, 11); return d.length <= 2 ? d : d.length <= 6 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d.length <= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`; };
  const maskCep = (v) => { const d = digits(v).slice(0, 8); return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d; };
  function bindMask(input, fn) { if (!input) return; const run = () => (input.value = fn(input.value)); input.addEventListener("input", run); run(); }

  /* ---------- Guia de tamanhos ---------- */
  function sizeTable(chart, mark = "") {
    const norm = (v) => String(v).replace(",", ".").trim().toLowerCase();
    return `<div class="sg-scroll"><table class="sg-table"><thead><tr>${chart.columns.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
      <tbody>${chart.rows.map((r) => `<tr class="${mark && r.some((v) => norm(v) === norm(mark) || norm(v).split(" / ").includes(norm(mark))) ? "hit" : ""}">${r.map((v) => `<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function openSizeGuide(p, mark) {
    const ch = window.SIZECHARTS?.forProduct(p); if (!ch) return;
    const how = SIZECHARTS.HOWTO[ch.kind] || "";
    document.getElementById("sg-body").innerHTML = `
      <span class="eyebrow">Guia de tamanhos</span><h3>${esc(ch.title)}</h3>
      <p class="sg-for">${esc(p.brand)} — ${esc(p.name)}</p>
      ${ch.rows.length ? sizeTable(ch, mark) : `<p class="muted">As medidas desta peça ainda não foram cadastradas. Fale com a gente que medimos para você.</p>`}
      ${ch.note ? `<p class="sg-note">${esc(ch.note)}</p>` : ""}
      ${how ? `<p class="sg-how"><b>Como medir:</b> ${esc(how)}</p>` : ""}
      <p class="sg-src">${ch.source ? `Fonte: tabela oficial ${esc(ch.source.name)} · <a href="${esc(ch.source.url)}" target="_blank" rel="noopener">ver na marca</a>` : "Medidas informadas pela loja."}${ch.edited ? " Ajustada pela loja para esta peça." : ""}</p>`;
    document.getElementById("sg-modal").hidden = false;
  }

  /* ---------- Contagem regressiva ---------- */
  function countdown(el, at, done) {
    const tick = () => {
      let s = Math.max(0, Math.floor((at - Date.now()) / 1000));
      if (!s) { clearInterval(iv); done && done(); return; }
      const d = Math.floor(s / 86400); s %= 86400;
      const h = Math.floor(s / 3600); s %= 3600;
      const m = Math.floor(s / 60); s %= 60;
      el.innerHTML = [[d, "dias"], [h, "horas"], [m, "min"], [s, "seg"]].map(([v, l]) => `<span><b>${String(v).padStart(2, "0")}</b>${l}</span>`).join("");
    };
    const iv = setInterval(tick, 1000); tick();
  }

  /* ---------- Página: Home ---------- */
  function home() {
    const lj = ASCONTENT.get("loja"), st = document.getElementById("loja-fisica");
    // SEO: a loja para o Google (nome, endereço, Instagram)
    setLd("ld-store", { "@context": "https://schema.org", "@type": "ClothingStore", name: "Advanced Style", url: SITE_URL,
      logo: SITE_URL + "assets/email/logo.png", image: SITE_URL + "assets/lookbook/look-7.jpg", sameAs: [STORE.instagram],
      description: "Sneakers, streetwear e grifes originais importados dos EUA e Japão.",
      address: { "@type": "PostalAddress", streetAddress: lj.address || undefined, addressLocality: "São Paulo", addressRegion: "SP", addressCountry: "BR" },
      ...(lj.hours ? { openingHours: lj.hours } : {}) });
    if (st) {
      st.querySelector("h3").innerHTML = esc(lj.store_title).replace(/\n/g, "<br>");
      const info = [lj.address && `📍 ${esc(lj.address)}`, lj.hours && `🕒 ${esc(lj.hours)}`].filter(Boolean).join("<br>");
      st.querySelector(".store-txt p").innerHTML = ASCONTENT.inline(lj.store_text) + (info ? `<br><br><span class="small">${info}</span>` : "");
      st.querySelector(".store-txt .btn").textContent = lj.store_btn;
    }
    const grid = document.getElementById("novidades");
    const chips = document.getElementById("novidades-chips");
    const draw = (cat) => {
      const list = PRODUCTS.filter((p) => p.status !== "vendido" && (!cat || p.category === cat)).slice(0, 8);
      grid.innerHTML = list.map(card).join(""); updateCount();
    };
    chips.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      chips.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      draw(b.dataset.cat);
    });
    draw("");

    // Próximo drop
    const next = PRODUCTS.map((p) => ({ p, d: dropOf(p) })).filter((x) => x.d.upcoming).sort((a, b) => a.d.at - b.d.at)[0];
    if (next) {
      const { p, d } = next;
      document.getElementById("drop-in").innerHTML = `
        <a class="drop-img" href="produto.html?id=${encodeURIComponent(p.id)}"><img src="${IMG(p.images[0])}" alt=""></a>
        <div class="drop-txt"><span class="eyebrow">Próximo drop</span><h3>${esc(p.brand)}<br>${esc(p.name)}</h3>
          <div class="cd" id="drop-cd"></div>
          <p>${p.earlyAccess ? `Clientes cadastrados têm <b>acesso antecipado de ${settings().early_access_hours}h</b>.` : "Cadastre-se para ser avisado."}</p>
          <div class="row-gap"><a class="btn btn-red" href="produto.html?id=${encodeURIComponent(p.id)}">Ver o drop</a>${window.ASDB?.state.user ? "" : `<a class="btn btn-light" href="conta.html">Criar conta</a>`}</div></div>`;
      document.getElementById("drop-sec").hidden = false;
      countdown(document.getElementById("drop-cd"), d.at, () => location.reload());
    }

    // Vendidos recentemente
    const sold = PRODUCTS.filter((p) => p.status === "vendido").sort((a, b) => Date.parse(b.updatedAt || 0) - Date.parse(a.updatedAt || 0)).slice(0, 4);
    if (sold.length) { document.getElementById("vendidos").innerHTML = sold.map(card).join(""); document.getElementById("vendidos-sec").hidden = false; }

    document.querySelectorAll("[data-cat-count]").forEach((el) => {
      const n = PRODUCTS.filter((p) => p.category === el.dataset.catCount && p.status !== "vendido").length;
      el.textContent = `${n} ${n === 1 ? "produto" : "produtos"}`;
    });

    const brands = BRANDS.map((b) => `<a href="loja.html?q=${encodeURIComponent(b)}">${b}</a>`).join("");
    document.getElementById("brands-track").innerHTML = brands + brands;
    document.getElementById("az").innerHTML = BRANDS.slice(0, 18).map((b) => `<a href="loja.html?q=${encodeURIComponent(b)}">${b}</a>`).join("");

    // Lista VIP
    const form = document.getElementById("news-form");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = form.email.value.trim().toLowerCase();
      const ok = document.querySelector(".news .ok");
      const st = window.ASDB?.state;
      if (st?.online) {
        const { error } = await st.sb.from("subscribers").insert({ email });
        if (error && error.code !== "23505") { ok.textContent = "Não foi possível cadastrar agora. Tente de novo."; ok.style.display = "block"; return; }
        ok.textContent = error ? "Esse e-mail já está na Lista VIP." : "Pronto! Você está na Lista VIP.";
      } else {
        ok.textContent = "Pronto! Você está na Lista VIP.";
      }
      if (ok.textContent.startsWith("Não foi")) { ok.style.display = "block"; return; }
      done(".news .wrap", { icon: "star", eyebrow: "Lista VIP · Advanced Club", title: ok.textContent.startsWith("Esse") ? "Você já está na lista" : "Bem-vindo à Lista VIP",
        text: "Você vai receber em primeira mão os drops, reposições e peças raras que chegarem na loja.",
        actions: [{ label: "Ver novidades", href: "loja.html" }, ...(window.ASDB?.state.user ? [] : [{ label: "Criar conta", href: "conta.html" }])],
        foot: "Clientes com conta também têm acesso antecipado aos drops." });
    });
  }

  /* ---------- Página: Loja ---------- */
  function shop() {
    const params = new URLSearchParams(location.search);
    let cat = params.get("cat") || "";
    const q = (params.get("q") || "").trim();
    const $ = (id) => document.getElementById(id);
    const grid = $("shop-grid"), chips = $("shop-chips"), sort = $("shop-sort"), title = $("shop-title"), countEl = $("shop-count");
    const fBrand = $("f-brand"), fSize = $("f-size"), fReady = $("f-ready"), fHide = $("f-hide-sold");

    chips.innerHTML = `<button data-cat="">Todos</button>` + Object.entries(CATEGORIES).map(([k, v]) => `<button data-cat="${k}">${v}</button>`).join("");
    const uniq = (arr) => [...new Set(arr)].filter(Boolean);
    fBrand.innerHTML += uniq(PRODUCTS.map((p) => p.brand)).sort((a, b) => a.localeCompare(b)).map((b) => `<option>${esc(b)}</option>`).join("");
    const sizeKey = (s) => { const n = parseFloat(String(s).replace(",", ".")); return isNaN(n) ? 1000 + ["PP", "P", "M", "G", "GG", "XG"].indexOf(String(s).toUpperCase()) : n; };
    fSize.innerHTML += uniq(PRODUCTS.flatMap((p) => p.sizes)).sort((a, b) => sizeKey(a) - sizeKey(b)).map((s) => `<option>${esc(s)}</option>`).join("");
    if (params.get("brand")) fBrand.value = params.get("brand");

    const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    function draw() {
      chips.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.cat === cat));
      let list = PRODUCTS.filter((p) => !cat || p.category === cat);
      if (q) list = list.filter((p) => norm(`${p.brand} ${p.name} ${p.desc}`).includes(norm(q)));
      if (fBrand.value) list = list.filter((p) => p.brand === fBrand.value);
      if (fSize.value) list = list.filter((p) => p.sizes.includes(fSize.value));
      if (fReady.checked) list = list.filter((p) => p.availability !== "encomenda" && p.status === "disponivel");
      if (fHide.checked) list = list.filter((p) => p.status !== "vendido");
      if (sort.value === "az") list = [...list].sort((a, b) => a.brand.localeCompare(b.brand));
      if (sort.value === "price") list = [...list].sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
      list = [...list.filter((p) => p.status !== "vendido"), ...list.filter((p) => p.status === "vendido")];
      title.textContent = q ? `“${q}”` : (CATEGORIES[cat] || "Todos os produtos");
      countEl.textContent = `${list.length} ${list.length === 1 ? "produto" : "produtos"}`;
      grid.innerHTML = list.length ? list.map(card).join("") : "";
      const empty = $("shop-empty");
      empty.style.display = list.length ? "none" : "block";
      if (!list.length) empty.innerHTML = `${q ? `Ainda não temos peças de “${esc(q)}” no site.` : "Nenhuma peça com esses filtros agora."} A loja traz novidades toda semana e também busca peças sob encomenda.<br><br><a class="btn btn-red" href="encomenda.html${q ? "?item=" + encodeURIComponent(q) : ""}">Pedir essa peça</a> <a class="btn btn-outline" href="loja.html">Ver todos</a>`;
      updateCount();
    }
    chips.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      cat = b.dataset.cat;
      const u = new URL(location); cat ? u.searchParams.set("cat", cat) : u.searchParams.delete("cat"); history.replaceState(null, "", u);
      draw();
    });
    [sort, fBrand, fSize, fReady, fHide].forEach((el) => el.addEventListener("change", draw));
    draw();
  }

  /* ---------- Página: Produto ---------- */
  function product() {
    const p = byId(new URLSearchParams(location.search).get("id") || document.body.dataset.id);
    if (!p) {
      document.title = "Peça não encontrada | Advanced Style";
      done("#pdp", { icon: "box", eyebrow: "Peça não encontrada", title: "Essa peça saiu da vitrine",
        text: "O link pode estar desatualizado ou a peça foi removida do site. Mas temos novidades toda semana e também buscamos sob encomenda.",
        actions: [{ label: "Ver novidades", href: "loja.html" }, { label: "Pedir sob encomenda", href: "encomenda.html" }] });
      document.getElementById("pdp").style.display = "block";
      document.getElementById("related").innerHTML = PRODUCTS.filter((x) => x.status !== "vendido").slice(0, 4).map(card).join("");
      updateCount(); return;
    }
    const sold = p.status === "vendido";
    const drop = dropOf(p);
    const blocked = sold || (drop.upcoming && !drop.canBuy);
    const chart = window.SIZECHARTS?.forProduct(p);
    document.title = `${p.brand} — ${p.name} | Advanced Style`;
    // SEO: endereço oficial da peça, descrição e dados de produto (as páginas p/<id>.html já vêm com isso no HTML)
    if (!document.body.dataset.id) {
      setMeta('link[rel="canonical"]', "href", pageUrl(p));
      setMeta('meta[name="description"]', "content", `${p.brand} ${p.name} original. ${p.price != null ? fmt(p.price) : "Sob consulta"}. Importado dos EUA, autenticidade garantida. Loja física na Vila Madalena, SP.`);
      const ld = { "@context": "https://schema.org", "@type": "Product", name: `${p.brand} ${p.name}`, brand: { "@type": "Brand", name: p.brand }, sku: p.id, url: pageUrl(p),
        image: (p.images || []).slice(0, 5).map((i) => new URL(IMG(i), location.href).href), description: p.desc || `${p.brand} ${p.name} original, importado.` };
      if (p.price != null) ld.offers = { "@type": "Offer", url: pageUrl(p), priceCurrency: "BRL", price: Number(p.price).toFixed(2),
        availability: `https://schema.org/${p.status === "vendido" ? "SoldOut" : p.availability === "encomenda" ? "BackOrder" : "InStock"}` };
      setLd("ld-product", ld);
    }
    let size = "";
    const sizes = `<div class="sizes-label"><span>Tamanho</span>${chart ? `<button class="sg-link" id="sg-open">${ICON.ruler} Guia de tamanhos</button>` : ""}</div>` + (p.sizes.length
      ? `<div class="sizes">${p.sizes.map((s) => `<button>${esc(s)}</button>`).join("")}</div>`
      : `<p class="note">Consulte os tamanhos disponíveis com a loja.</p>`);
    const cond = CONDITIONS[p.condition];
    const avail = p.availability === "encomenda"
      ? `<div class="avail enc"><b>Sob encomenda</b>${p.leadTime ? ` · chega em ${esc(p.leadTime)}` : ""}</div>`
      : (p.status === "disponivel" ? `<div class="avail ok"><b>Pronta entrega</b> · envio imediato ou retirada na loja</div>` : "");
    const msg = (sz) => `Olá! Tenho interesse no ${p.brand} — ${p.name}${sz ? ` (tam. ${sz})` : ""}.\n${pageUrl(p)}`;
    const wa = waLink(msg(""));

    let dropBox = "";
    if (drop.upcoming) dropBox = `<div class="drop-box"><span class="eyebrow">Drop em</span><div class="cd" id="pdp-cd"></div>
      <p>${drop.canBuy ? "Seu acesso antecipado está liberado: você já pode pedir esta peça." : p.earlyAccess ? (window.ASDB?.state.user ? `O acesso antecipado abre ${settings().early_access_hours}h antes do drop.` : `Clientes cadastrados compram ${settings().early_access_hours}h antes. <a href="conta.html">Criar conta</a>`) : "Disponível para pedido assim que o drop abrir."}</p></div>`;

    document.getElementById("pdp").innerHTML = `
      <div class="gallery">
        <div class="thumbs">${p.images.map((im, i) => `<button class="${i ? "" : "on"}" data-img="${esc(im)}"><img src="${IMG(im)}" alt=""></button>`).join("")}</div>
        <div class="main-img"><img id="main-img" src="${IMG(p.images[0] || "")}" alt="${esc(p.brand + " " + p.name)}"></div>
      </div>
      <div class="pdp-info">
        <div class="crumbs"><a href="index.html">Início</a> / <a href="loja.html?cat=${p.category}">${CATEGORIES[p.category]}</a></div>
        <div class="brand">${esc(p.brand)}</div>
        <h1>${esc(p.name)}</h1>
        ${p.status !== "disponivel" ? `<span class="status-tag ${p.status}">${sold ? "Vendido" : "Reservado"}</span>` : ""}
        ${p.promo ? `<span class="status-tag promo">${esc(p.promo)}</span>` : ""}
        ${cond ? `<span class="status-tag cond">Condição: ${cond.label}</span>` : ""}
        ${priceHTML(p, true)}
        ${p.price == null ? `<p class="note">Valores negociados diretamente com a loja. Peça exclusiva.</p>` : ""}
        ${avail}
        ${dropBox}
        ${sizes}
        <div class="pdp-actions">
          <button class="btn btn-solid" id="add" ${blocked ? "disabled" : ""}>${sold ? "Peça vendida" : drop.upcoming && !drop.canBuy ? "Disponível no drop" : "Adicionar à minha lista"}</button>
          ${wa && !sold ? `<a class="btn btn-wa" id="wa-buy" href="${wa}" target="_blank" rel="noopener">${ICON.wa} Comprar pelo WhatsApp</a>` : ""}
          <a class="btn ${wa && !sold ? "btn-outline" : "btn-red"}" href="${STORE.dm}" target="_blank" rel="noopener">Consultar no Instagram</a>
        </div>
        ${sold || drop.upcoming ? `<div class="alert-box" id="alert-box"><b>${sold ? "Quer essa peça?" : "Não perca o drop"}</b>
          <p>${sold ? "Avisamos você se chegar outra igual ou parecida." : "Avisamos você assim que o drop abrir."}</p>
          <button class="btn btn-outline" id="alert-open">🔔 Me avise quando chegar</button>
          ${sold ? `<a class="link-btn" href="encomenda.html?item=${encodeURIComponent(p.brand + " " + p.name)}">ou peça sob encomenda →</a>` : ""}</div>` : ""}
        <p class="pdp-desc">${esc(p.desc)}</p>
        ${p.ig ? `<a class="ig-link" href="${esc(p.ig)}" target="_blank" rel="noopener">Ver post original no Instagram →</a>` : ""}
        <div class="acc">
          ${cond ? `<details open><summary>Condição: ${cond.label}</summary><p>${esc(cond.text)}</p>
            <div class="cond-scale">${Object.entries(CONDITIONS).map(([k, c]) => `<span class="${k === p.condition ? "on" : ""}">${c.label}</span>`).join("")}</div></details>` : ""}
          ${p.included?.length ? `<details ${cond ? "" : "open"}><summary>O que acompanha</summary><ul class="incl">${p.included.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></details>` : ""}
          <details ${cond || p.included?.length ? "" : "open"}><summary>Autenticidade garantida</summary><p>Todas as peças são originais, importadas diretamente dos EUA e Japão e conferidas item por item antes da venda (etiquetas, costuras, materiais, códigos e embalagem). <a href="autenticidade.html">Veja como verificamos →</a></p></details>
          <details><summary>Envio e retirada</summary>${ASCONTENT.rich(ASCONTENT.get("loja").shipping)}</details>
          <details><summary>Pagamento</summary><p>${settings().pix_discount > 0 ? `Pix com ${Number(settings().pix_discount)}% de desconto ou cartão em até ${settings().installments}x sem juros. ` : ""}${ASCONTENT.inline(ASCONTENT.get("loja").payment)}</p></details>
        </div>
      </div>`;

    if (drop.upcoming) countdown(document.getElementById("pdp-cd"), drop.at, () => location.reload());

    // Barra fixa no celular com preço e botão principal
    if (!sold) {
      const mainBtn = wa && !blocked ? `<a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener" id="sticky-wa">${ICON.wa} Comprar</a>` : `<button class="btn btn-solid" id="sticky-add" ${blocked ? "disabled" : ""}>${blocked ? "Em breve" : "Salvar na lista"}</button>`;
      document.body.insertAdjacentHTML("beforeend", `<div class="pdp-sticky" id="pdp-sticky"><div><b>${esc(p.name)}</b><span>${p.price == null ? "Sob consulta" : (p.priceFrom ? "a partir de " : "") + fmt(p.price)}</span></div>${mainBtn}</div>`);
      const bar = document.getElementById("pdp-sticky");
      new IntersectionObserver(([en]) => bar.classList.toggle("on", !en.isIntersecting && en.boundingClientRect.top < 0)).observe(document.querySelector(".pdp-actions"));
      document.getElementById("sticky-add")?.addEventListener("click", () => document.getElementById("add").click());
    }

    // Galeria: deslizar no celular e ampliar em tela cheia
    let cur = 0;
    const show = (i) => {
      cur = (i + p.images.length) % p.images.length;
      document.getElementById("main-img").src = IMG(p.images[cur]);
      document.querySelectorAll(".thumbs button").forEach((x, j) => x.classList.toggle("on", j === cur));
      const lb = document.getElementById("lb"); if (lb) { lb.querySelector("img").src = IMG(p.images[cur]); lb.querySelector(".lb-n").textContent = `${cur + 1} / ${p.images.length}`; }
    };
    const swipe = (el, onLeft, onRight) => {
      let x0 = null;
      el.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
      el.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) (dx < 0 ? onLeft : onRight)(); x0 = null; });
    };
    const mainBox = document.querySelector(".main-img");
    if (p.images.length > 1) {
      mainBox.insertAdjacentHTML("beforeend", `<button class="gal-nav prev" aria-label="Foto anterior">‹</button><button class="gal-nav next" aria-label="Próxima foto">›</button><div class="gal-dots">${p.images.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>`);
      mainBox.querySelector(".prev").onclick = (e) => { e.stopPropagation(); show(cur - 1); };
      mainBox.querySelector(".next").onclick = (e) => { e.stopPropagation(); show(cur + 1); };
      swipe(mainBox, () => show(cur + 1), () => show(cur - 1));
    }
    const syncDots = () => mainBox.querySelectorAll(".gal-dots i").forEach((d, j) => d.classList.toggle("on", j === cur));
    new MutationObserver(syncDots).observe(document.getElementById("main-img"), { attributes: true, attributeFilter: ["src"] });
    mainBox.insertAdjacentHTML("beforeend", `<span class="gal-zoom">Toque para ampliar</span>`);
    mainBox.addEventListener("click", () => {
      document.body.insertAdjacentHTML("beforeend", `<div class="lb" id="lb" role="dialog" aria-label="Fotos ampliadas"><button class="lb-x" aria-label="Fechar">×</button>
        ${p.images.length > 1 ? `<button class="lb-nav prev" aria-label="Anterior">‹</button><button class="lb-nav next" aria-label="Próxima">›</button>` : ""}
        <img src="${IMG(p.images[cur])}" alt="${esc(p.brand + " " + p.name)}"><span class="lb-n">${cur + 1} / ${p.images.length}</span></div>`);
      const lb = document.getElementById("lb");
      document.body.style.overflow = "hidden";
      const close = () => { lb.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", key); };
      const key = (e) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") show(cur + 1); if (e.key === "ArrowLeft") show(cur - 1); };
      document.addEventListener("keydown", key);
      lb.addEventListener("click", (e) => { if (e.target.closest(".lb-nav.prev")) show(cur - 1); else if (e.target.closest(".lb-nav.next")) show(cur + 1); else if (e.target.tagName !== "IMG") close(); });
      lb.querySelector("img").addEventListener("click", (e) => { e.stopPropagation(); e.target.classList.toggle("zoom"); });
      swipe(lb, () => show(cur + 1), () => show(cur - 1));
    });

    // Me avise quando chegar
    document.getElementById("alert-open")?.addEventListener("click", () => {
      const box = document.getElementById("alert-box"), pr = window.ASDB?.state.profile;
      box.innerHTML = `<form class="form" id="alert-f"><b>Onde avisamos você?</b>
        <label>Nome<input name="name" required value="${esc(pr?.full_name || "")}" autocomplete="name"></label>
        <label>WhatsApp ou e-mail<input name="contact" required value="${esc(pr?.phone || window.ASDB?.state.user?.email || "")}"></label>
        ${p.sizes.length ? `<label>Tamanho que você procura<input name="size" value="${esc(size)}" placeholder="Opcional"></label>` : ""}
        <button class="btn btn-solid">Quero ser avisado</button><p class="form-msg"></p></form>`;
      const f = document.getElementById("alert-f");
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const st = window.ASDB?.state, btn = f.querySelector(".btn");
        const row = { product_id: p.id, name: f.name.value.trim(), contact: f.contact.value.trim(), size: f.size?.value.trim() || null, user_id: st?.user?.id || null };
        if (st?.online) {
          btn.disabled = true;
          const { error } = await st.sb.from("alerts").insert(row);
          btn.disabled = false;
          if (error) { f.querySelector(".form-msg").className = "form-msg err"; f.querySelector(".form-msg").textContent = "Não foi possível salvar agora. Tente de novo."; return; }
        }
        done(box, { icon: "star", eyebrow: "Aviso ativado", title: "Pode deixar", text: `Assim que ${sold ? "chegar uma peça igual ou parecida" : "o drop abrir"}, avisamos em <b>${esc(row.contact)}</b>.`,
          actions: [{ label: "Ver outras peças", href: "loja.html" }] });
      });
      f.name.focus();
    });
    document.querySelector(".thumbs").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      show([...document.querySelectorAll(".thumbs button")].indexOf(b));
    });
    document.querySelector(".sizes")?.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      document.querySelectorAll(".sizes button").forEach((x) => x.classList.toggle("on", x === b));
      size = b.textContent;
      const w = document.getElementById("wa-buy"); if (w) w.href = waLink(msg(size));
    });
    document.getElementById("sg-open")?.addEventListener("click", () => openSizeGuide(p, size));
    document.getElementById("add").addEventListener("click", () => {
      if (p.sizes.length > 1 && !size) return toast("Selecione um tamanho");
      addToList(p.id, size || (p.sizes.length === 1 ? p.sizes[0] : ""));
      document.body.classList.add("drawer-open");
    });

    const related = PRODUCTS.filter((x) => x.id !== p.id && x.status !== "vendido" && x.category === p.category)
      .concat(PRODUCTS.filter((x) => x.status !== "vendido" && x.category !== p.category)).slice(0, 4);
    document.getElementById("related").innerHTML = related.map(card).join("");
    updateCount();
  }

  window.AS = { openDrawer, done, maskPhone, maskCep, bindMask, digits, IMG, esc, fmt, fmt2, card, priceHTML, toast, getList, setList, updateCount, ICON, CONDITIONS, INCLUDED, waLink, settings, sizeTable, countdown };
  const page = document.body.dataset.page;
  const ready = window.ASDB ? ASDB.ready : Promise.resolve();
  // Espera o HTML inteiro (inclusive scripts das páginas) antes de montar
  const domReady = document.readyState === "loading" ? new Promise((r) => document.addEventListener("DOMContentLoaded", r)) : Promise.resolve();
  Promise.all([ready, domReady]).then(() => {
    shell();
    if (page === "home") home();
    if (page === "loja") shop();
    if (page === "produto") product();
    AS.listReady = pullList();
    document.dispatchEvent(new Event("as:ready"));
  });
})();

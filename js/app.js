/* RL DEV · Soluções tecnológicas — Site Advanced Style */
/* ADVANCED STYLE — comportamento compartilhado entre as páginas */
(function () {
  const IMG = (name) => (/^https?:|^data:/.test(name || "") ? name : `assets/products/${name}.jpg`);
  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const fmt = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const ICON = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6-8 11-8 11z"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2"/></svg>',
    ig: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>'
  };

  const LOGO = (cls = "") =>
    `<a href="index.html" class="logo ${cls}" aria-label="Advanced Style — início"><span class="logo-adv">Advanced</span><span class="logo-style">Style</span></a>`;

  /* ---------- Preço ---------- */
  function priceHTML(p) {
    if (p.price == null) return `<div class="price"><span class="consult">Sob consulta</span></div>`;
    const old = p.oldPrice ? `<s>${fmt(p.oldPrice)}</s>` : "";
    const inst = `<div class="inst">10x de ${fmt(p.price / 10)} sem juros</div>`;
    return `<div class="price">${old}${fmt(p.price)}</div>${inst}`;
  }

  /* ---------- Lista de interesse (localStorage) ---------- */
  const KEY = "as_lista";
  const getList = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const setList = (l, sync = true) => { localStorage.setItem(KEY, JSON.stringify(l)); renderDrawer(); updateCount(); if (sync) syncList(l); };
  // Logado: a lista também fica salva na conta (Supabase)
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
    if (valid.length !== (data || []).length) syncList(valid); // envia itens salvos antes do login
  }
  const inList = (id) => getList().some((i) => i.id === id);
  function addToList(id, size) {
    const l = getList().filter((i) => i.id !== id);
    l.push({ id, size: size || "" });
    setList(l);
    toast("Adicionado à sua lista");
  }
  function toggleList(id) {
    if (inList(id)) { setList(getList().filter((i) => i.id !== id)); toast("Removido da lista"); }
    else addToList(id);
  }
  function updateCount() {
    const n = getList().length;
    document.querySelectorAll("[data-count]").forEach((el) => (el.textContent = n || ""));
    document.querySelectorAll(".fav[data-id]").forEach((b) => b.classList.toggle("on", inList(b.dataset.id)));
  }

  /* ---------- Card ---------- */
  function card(p) {
    const alt = p.images[1] ? `<img class="alt" src="${IMG(p.images[1])}" alt="" loading="lazy">` : "";
    const st = p.status === "vendido" ? "Vendido" : p.status === "reservado" ? "Reservado" : "";
    const label = st || (p.promo ? "Promo" : p.badge);
    const badge = label ? `<span class="badge ${st ? "dark" : ["Raro", "1/1", "Top 5", "Promo"].includes(label) ? "red" : ""}">${esc(label)}</span>` : "";
    return `<a class="card" href="produto.html?id=${p.id}">
      <div class="img">${badge}
        <button class="fav" data-id="${p.id}" aria-label="Adicionar à lista">${ICON.heart}</button>
        <img src="${IMG(p.images[0])}" alt="${esc(p.brand + " " + p.name)}" loading="lazy">${alt}
        <div class="quick">Ver detalhes</div>
      </div>
      <div class="info"><div class="brand">${esc(p.brand)}</div><div class="name">${esc(p.name)}</div>${priceHTML(p)}</div>
    </a>`;
  }

  /* ---------- Header / footer / drawer ---------- */
  function shell() {
    const page = document.body.dataset.page;
    const active = (k) => (page === k ? "active" : "");
    const brandLinks = (arr) => arr.map((b) => `<li><a href="loja.html?q=${encodeURIComponent(b)}">${b}</a></li>`).join("");

    const promos = window.ASDB ? ASDB.activePromos().map((pr) => `${pr.title} · ${Number(pr.percent)}% OFF`) : [];
    const announce = `<div class="announce"><div class="announce-track">${
      Array(2).fill([...promos,
        "Importados direto dos EUA para o Brasil",
        "Loja física na Vila Madalena · SP",
        "Peças exclusivas e limitadas 1/1",
        "Autenticidade garantida",
        "Atendimento via DM no Instagram"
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
            <div><h5>Ver</h5><ul><li><a href="loja.html?cat=tenis">Todos os tênis</a></li><li><a href="loja.html">Todos os produtos</a></li></ul></div>
            <a class="mega-feat" href="produto.html?id=travis-scott-jordan-1-low-black-phantom"><img src="${IMG("ts-black-phantom-1")}" alt=""><span>Black Phantom →</span></a>
          </div></div>
        </div>
        <div><a href="loja.html?cat=roupas">Roupas</a></div>
        <div><a href="loja.html?cat=bones">Bonés</a></div>
        <div><a href="loja.html?cat=kits">Kits</a></div>
        <div><a href="index.html#marcas">Marcas</a></div>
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
      <a href="loja.html?cat=bones">Bonés</a><a href="loja.html?cat=kits">Kits</a><a href="index.html#marcas">Marcas</a>
      <a href="conta.html">Minha conta</a><a href="${STORE.instagram}" target="_blank" rel="noopener">Instagram</a></div>`;

    const footer = `<footer class="site"><div class="wrap">
      <div class="ft">
        <div>${LOGO("inverse")}<p>Streetwear e grifes importadas direto dos EUA e Japão. Peças exclusivas, limitadas e com autenticidade garantida.</p></div>
        <div><h6>Loja</h6><ul><li><a href="loja.html">Novidades</a></li><li><a href="loja.html?cat=tenis">Tênis</a></li><li><a href="loja.html?cat=roupas">Roupas</a></li><li><a href="loja.html?cat=bones">Bonés</a></li><li><a href="loja.html?cat=kits">Kits</a></li></ul></div>
        <div><h6>Atendimento</h6><ul><li><a href="${STORE.dm}" target="_blank" rel="noopener">Falar no Instagram</a></li><li><a href="index.html#loja-fisica">Loja física</a></li><li><a href="index.html#confianca">Autenticidade</a></li><li><a href="conta.html">Minha conta</a></li></ul></div>
        <div><h6>Siga</h6><ul><li><a href="${STORE.instagram}" target="_blank" rel="noopener">${STORE.handle}</a></li><li>${STORE.city}</li></ul></div>
      </div>
      <div class="ft-bottom"><span>© ${new Date().getFullYear()} Advanced Style. Todos os direitos reservados. · Desenvolvido por RL DEV</span><span>EUA → Brasil</span></div>
    </div></footer>`;

    const drawer = `<div class="drawer-bg" data-drawer></div>
      <aside class="drawer" aria-label="Minha lista">
        <div class="drawer-head"><h4>Minha lista</h4><button data-drawer aria-label="Fechar">×</button></div>
        <div class="drawer-body"></div>
        <div class="drawer-foot">
          <p>As peças são exclusivas e os valores são negociados direto com a loja. Envie sua lista pelo Instagram para confirmar disponibilidade, tamanho e preço.</p>
          <button class="btn btn-red" data-send>${ICON.ig.replace("<svg", '<svg style="width:16px;height:16px;stroke:#fff;fill:none;stroke-width:1.6"')} Enviar lista pelo Instagram</button>
        </div>
      </aside><div class="toast"></div>`;

    document.body.insertAdjacentHTML("afterbegin", announce + header);
    document.body.insertAdjacentHTML("beforeend", footer + drawer);

    document.addEventListener("click", (e) => {
      const fav = e.target.closest(".fav[data-id]");
      if (fav) { e.preventDefault(); toggleList(fav.dataset.id); return; }
      if (e.target.closest("[data-drawer]")) document.body.classList.toggle("drawer-open");
      if (e.target.closest("[data-menu]")) document.querySelector(".mobile-nav").classList.toggle("open");
      if (e.target.closest("[data-search]")) {
        const s = document.querySelector(".search-bar"); s.classList.toggle("open");
        if (s.classList.contains("open")) s.querySelector("input").focus();
      }
      const rm = e.target.closest("[data-remove]");
      if (rm) setList(getList().filter((i) => i.id !== rm.dataset.remove));
      if (e.target.closest("[data-send]")) sendList();
    });
    renderDrawer(); updateCount();
  }

  function renderDrawer() {
    const body = document.querySelector(".drawer-body"); if (!body) return;
    const l = getList();
    body.innerHTML = l.length ? l.map((i) => {
      const p = byId(i.id); if (!p) return "";
      return `<div class="d-item"><a href="produto.html?id=${p.id}"><img src="${IMG(p.images[0])}" alt=""></a>
        <div><b>${esc(p.brand)}</b><span>${esc(p.name)}</span><small>${i.size ? "Tamanho: " + esc(i.size) + " · " : ""}${p.price == null ? "Sob consulta" : fmt(p.price)}</small></div>
        <button data-remove="${p.id}">Remover</button></div>`;
    }).join("") : `<p class="empty">Sua lista está vazia.<br><br><a class="btn btn-outline" href="loja.html">Ver produtos</a></p>`;
  }

  async function sendList() {
    const l = getList();
    const txt = l.length
      ? "Olá! Tenho interesse nestas peças do site:\n" + l.map((i) => { const p = byId(i.id); return p ? `• ${p.brand} — ${p.name}${i.size ? " (tam. " + i.size + ")" : ""}` : ""; }).join("\n")
      : "Olá! Vim pelo site e gostaria de mais informações.";
    const st = window.ASDB?.state;
    if (l.length && st?.online && st.user) st.sb.from("inquiries").insert({ user_id: st.user.id, items: l.map((i) => { const p = byId(i.id); return { id: i.id, size: i.size, brand: p?.brand, name: p?.name, price: p?.price ?? null }; }) }).then(() => {});
    try { await navigator.clipboard.writeText(txt); toast("Lista copiada! Cole na conversa do Instagram."); } catch { toast("Abrindo o Instagram…"); }
    setTimeout(() => window.open(STORE.dm, "_blank", "noopener"), 600);
  }

  let tt;
  function toast(msg) {
    const t = document.querySelector(".toast"); if (!t) return;
    t.textContent = msg; t.classList.add("show");
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ---------- Página: Home ---------- */
  function home() {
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

    document.querySelectorAll("[data-cat-count]").forEach((el) => {
      const n = PRODUCTS.filter((p) => p.category === el.dataset.catCount).length;
      el.textContent = `${n} ${n === 1 ? "produto" : "produtos"}`;
    });

    const brands = BRANDS.map((b) => `<a href="loja.html?q=${encodeURIComponent(b)}">${b}</a>`).join("");
    document.getElementById("brands-track").innerHTML = brands + brands;
    document.getElementById("az").innerHTML = BRANDS.slice(0, 18).map((b) => `<a href="loja.html?q=${encodeURIComponent(b)}">${b}</a>`).join("");

    const form = document.getElementById("news-form");
    form.addEventListener("submit", (e) => { e.preventDefault(); form.reset(); document.querySelector(".news .ok").style.display = "block"; });
  }

  /* ---------- Página: Loja ---------- */
  function shop() {
    const params = new URLSearchParams(location.search);
    let cat = params.get("cat") || "";
    const q = (params.get("q") || "").trim();
    const grid = document.getElementById("shop-grid");
    const chips = document.getElementById("shop-chips");
    const sort = document.getElementById("shop-sort");
    const title = document.getElementById("shop-title");
    const countEl = document.getElementById("shop-count");

    chips.innerHTML = `<button data-cat="">Todos</button>` + Object.entries(CATEGORIES).map(([k, v]) => `<button data-cat="${k}">${v}</button>`).join("");

    const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    function draw() {
      chips.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.cat === cat));
      let list = PRODUCTS.filter((p) => !cat || p.category === cat);
      if (q) list = list.filter((p) => norm(`${p.brand} ${p.name} ${p.desc}`).includes(norm(q)));
      if (sort.value === "az") list = [...list].sort((a, b) => a.brand.localeCompare(b.brand));
      if (sort.value === "price") list = [...list].sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
      list = [...list.filter((p) => p.status !== "vendido"), ...list.filter((p) => p.status === "vendido")];
      title.textContent = q ? `“${q}”` : (CATEGORIES[cat] || "Todos os produtos");
      countEl.textContent = `${list.length} ${list.length === 1 ? "produto" : "produtos"}`;
      grid.innerHTML = list.length ? list.map(card).join("") : "";
      const empty = document.getElementById("shop-empty");
      empty.style.display = list.length ? "none" : "block";
      if (!list.length && q) empty.innerHTML = `Ainda não temos peças de “${esc(q)}” no site, mas a loja trabalha com novidades toda semana.<br><br><a class="btn btn-red" href="${STORE.dm}" target="_blank" rel="noopener">Consultar disponibilidade no Instagram</a>`;
      updateCount();
    }
    chips.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      cat = b.dataset.cat;
      const u = new URL(location); cat ? u.searchParams.set("cat", cat) : u.searchParams.delete("cat"); history.replaceState(null, "", u);
      draw();
    });
    sort.addEventListener("change", draw);
    draw();
  }

  /* ---------- Página: Produto ---------- */
  function product() {
    const p = byId(new URLSearchParams(location.search).get("id")) || PRODUCTS[0];
    if (!p) { document.getElementById("pdp").innerHTML = '<p class="empty">Produto não encontrado. <a href="loja.html">Ver a loja</a></p>'; return; }
    const sold = p.status === "vendido";
    document.title = `${p.brand} — ${p.name} | Advanced Style`;
    let size = "";
    const sizes = p.sizes.length
      ? `<div class="sizes-label">Tamanho</div><div class="sizes">${p.sizes.map((s) => `<button>${esc(s)}</button>`).join("")}</div>`
      : `<div class="sizes-label">Tamanho</div><p class="note">Consulte os tamanhos disponíveis pelo Instagram.</p>`;

    document.getElementById("pdp").innerHTML = `
      <div class="gallery">
        <div class="thumbs">${p.images.map((im, i) => `<button class="${i ? "" : "on"}" data-img="${im}"><img src="${IMG(im)}" alt=""></button>`).join("")}</div>
        <div class="main-img"><img id="main-img" src="${IMG(p.images[0] || "")}" alt="${esc(p.brand + " " + p.name)}"></div>
      </div>
      <div class="pdp-info">
        <div class="crumbs"><a href="index.html">Início</a> / <a href="loja.html?cat=${p.category}">${CATEGORIES[p.category]}</a></div>
        <div class="brand">${esc(p.brand)}</div>
        <h1>${esc(p.name)}</h1>
        ${p.status !== "disponivel" ? `<span class="status-tag ${p.status}">${sold ? "Vendido" : "Reservado"}</span>` : ""}
        ${p.promo ? `<span class="status-tag promo">${esc(p.promo)}</span>` : ""}
        ${priceHTML(p)}
        ${p.price == null ? `<p class="note">Valores negociados diretamente com a loja. Peça exclusiva.</p>` : ""}
        ${sizes}
        <div class="pdp-actions">
          <button class="btn btn-solid" id="add" ${sold ? "disabled" : ""}>${sold ? "Peça vendida" : "Adicionar à minha lista"}</button>
          <a class="btn btn-red" href="${STORE.dm}" target="_blank" rel="noopener">Consultar no Instagram</a>
        </div>
        <p class="pdp-desc">${esc(p.desc)}</p>
        ${p.ig ? `<a class="ig-link" href="${p.ig}" target="_blank" rel="noopener">Ver post original no Instagram →</a>` : ""}
        <div class="acc">
          <details open><summary>Autenticidade</summary><p>Todas as peças são originais, importadas diretamente dos EUA e Japão e verificadas antes da venda.</p></details>
          <details><summary>Envio e retirada</summary><p>Enviamos para todo o Brasil. Também é possível retirar ou conhecer a peça na nossa loja física na Vila Madalena, em São Paulo.</p></details>
          <details><summary>Pagamento</summary><p>Combine a forma de pagamento diretamente com a nossa equipe pelo Instagram.</p></details>
        </div>
      </div>`;

    document.querySelector(".thumbs").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      document.querySelectorAll(".thumbs button").forEach((x) => x.classList.toggle("on", x === b));
      document.getElementById("main-img").src = IMG(b.dataset.img);
    });
    document.querySelector(".sizes")?.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      document.querySelectorAll(".sizes button").forEach((x) => x.classList.toggle("on", x === b));
      size = b.textContent;
    });
    document.getElementById("add").addEventListener("click", () => {
      if (p.sizes.length > 1 && !size) return toast("Selecione um tamanho");
      addToList(p.id, size || (p.sizes.length === 1 ? p.sizes[0] : ""));
      document.body.classList.add("drawer-open");
    });

    const related = PRODUCTS.filter((x) => x.id !== p.id && x.category === p.category).concat(PRODUCTS.filter((x) => x.category !== p.category)).slice(0, 4);
    document.getElementById("related").innerHTML = related.map(card).join("");
    updateCount();
  }

  window.AS = { IMG, esc, fmt, card, priceHTML, toast, getList, setList, updateCount, ICON };
  const page = document.body.dataset.page;
  const ready = window.ASDB ? ASDB.ready : Promise.resolve();
  ready.then(() => {
    shell();
    if (page === "home") home();
    if (page === "loja") shop();
    if (page === "produto") product();
    AS.listReady = pullList();
    document.dispatchEvent(new Event("as:ready"));
  });
})();

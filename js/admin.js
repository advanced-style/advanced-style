/* RL DEV · Soluções tecnológicas — Site Advanced Style */
/* Painel do dono: produtos, preços, fotos, promoções, consultas e clientes */
(function () {
  const root = document.getElementById("admin");
  const { esc, fmt, IMG, toast } = window.AS;
  const st = ASDB.state;
  const CAT = CATEGORIES;
  const STATUS = { disponivel: "Disponível", reservado: "Reservado", vendido: "Vendido" };
  let products = [], promos = [], tab = "produtos";

  ASDB.ready.then(() => {
    if (!st.online) {
      root.innerHTML = `<div class="panel"><h3>Banco de dados não conectado</h3><p class="muted">Preencha <code>js/config.js</code> com a URL e a chave pública do Supabase para usar o painel.</p></div>`;
      return;
    }
    if (!st.user) { root.innerHTML = `<div class="panel"><h3>Acesso restrito</h3><p class="muted">Entre com a conta do dono para acessar o painel.</p><br><a class="btn btn-solid" href="conta.html">Entrar</a></div>`; return; }
    if (!ASDB.isAdmin()) { root.innerHTML = `<div class="panel"><h3>Acesso restrito</h3><p class="muted">Esta conta não tem permissão de dono.</p></div>`; return; }
    root.innerHTML = `
      <div class="tabs" id="tabs">
        <button data-tab="produtos">Produtos</button><button data-tab="promocoes">Promoções</button>
        <button data-tab="consultas">Consultas</button><button data-tab="clientes">Clientes</button>
      </div>
      <div id="tab-body"></div>
      <div class="modal" id="modal"><div class="modal-box" id="modal-box"></div></div>`;
    document.getElementById("tabs").addEventListener("click", (e) => {
      const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; show(); }
    });
    document.getElementById("modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
    show();
  });

  const body = () => document.getElementById("tab-body");
  const closeModal = () => document.getElementById("modal").classList.remove("open");
  const openModal = (html) => { document.getElementById("modal-box").innerHTML = html; document.getElementById("modal").classList.add("open"); };
  const fail = (error) => { console.error(error); toast("Erro: " + (error.message || error)); };

  function show() {
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    ({ produtos: tabProducts, promocoes: tabPromos, consultas: tabInquiries, clientes: tabClients })[tab]();
  }

  async function loadProducts() {
    const { data, error } = await st.sb.from("products").select("*").order("sort_order").order("created_at", { ascending: false });
    if (error) return fail(error);
    products = data;
  }

  /* =================== PRODUTOS =================== */
  async function tabProducts() {
    body().innerHTML = `<p class="muted">Carregando…</p>`;
    await loadProducts();
    body().innerHTML = `
      <div class="adm-bar">
        <input id="adm-q" placeholder="Buscar produto…">
        <select id="adm-cat"><option value="">Todas as categorias</option>${Object.entries(CAT).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
        <button class="btn btn-red" id="new">+ Novo produto</button>
      </div>
      <div class="adm-table" id="plist"></div>`;
    const draw = () => {
      const q = document.getElementById("adm-q").value.toLowerCase(), c = document.getElementById("adm-cat").value;
      const list = products.filter((p) => (!c || p.category === c) && `${p.brand} ${p.name}`.toLowerCase().includes(q));
      document.getElementById("plist").innerHTML = list.map((p) => `
        <div class="adm-row ${p.visible ? "" : "hidden-row"}">
          <img src="${IMG(p.images[0] || "")}" alt="">
          <div class="adm-name"><b>${esc(p.brand)}</b><span>${esc(p.name)}</span><small>${CAT[p.category]}${p.visible ? "" : " · oculto"}</small></div>
          <div class="adm-price">${p.price == null ? "Sob consulta" : fmt(Number(p.price))}${p.old_price ? `<s>${fmt(Number(p.old_price))}</s>` : ""}</div>
          <select data-status="${esc(p.id)}">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${p.status === k ? "selected" : ""}>${v}</option>`).join("")}</select>
          <button class="btn btn-outline sm" data-edit="${esc(p.id)}">Editar</button>
        </div>`).join("") || `<p class="empty">Nenhum produto.</p>`;
    };
    draw();
    document.getElementById("adm-q").addEventListener("input", draw);
    document.getElementById("adm-cat").addEventListener("change", draw);
    document.getElementById("new").addEventListener("click", () => editor(null));
    document.getElementById("plist").addEventListener("click", (e) => {
      const b = e.target.closest("[data-edit]"); if (b) editor(products.find((p) => p.id === b.dataset.edit));
    });
    document.getElementById("plist").addEventListener("change", async (e) => {
      const s = e.target.closest("[data-status]"); if (!s) return;
      const { error } = await st.sb.from("products").update({ status: s.value }).eq("id", s.dataset.status);
      if (error) return fail(error);
      products.find((p) => p.id === s.dataset.status).status = s.value; toast("Status atualizado");
    });
  }

  const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
  const numOrNull = (v) => { v = String(v).replace(/\./g, "").replace(",", ".").trim(); return v === "" ? null : Number(v); };

  function editor(p) {
    const isNew = !p;
    p = p || { brand: "", name: "", category: "tenis", price: null, old_price: null, sizes: [], badge: "", description: "", ig_url: "", images: [], status: "disponivel", visible: true,
      sort_order: products.length ? Math.min(...products.map((x) => x.sort_order)) - 10 : 0 };
    let images = [...p.images];

    openModal(`
      <div class="modal-head"><h3>${isNew ? "Novo produto" : "Editar produto"}</h3><button class="x" data-close>×</button></div>
      <form class="form adm-form" id="pf">
        <div class="two"><label>Marca<input name="brand" value="${esc(p.brand)}" required placeholder="Ex.: Jordan x Travis Scott"></label>
          <label>Categoria<select name="category">${Object.entries(CAT).map(([k, v]) => `<option value="${k}" ${p.category === k ? "selected" : ""}>${v}</option>`).join("")}</select></label></div>
        <label>Nome do produto<input name="name" value="${esc(p.name)}" required placeholder="Ex.: Air Jordan 1 Low OG “Black Phantom”"></label>
        <div class="three">
          <label>Preço (R$)<input name="price" inputmode="decimal" value="${p.price ?? ""}" placeholder="Vazio = Sob consulta"></label>
          <label>Preço “de” (riscado)<input name="old_price" inputmode="decimal" value="${p.old_price ?? ""}" placeholder="Opcional"></label>
          <label>Status<select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${p.status === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
        </div>
        <div class="three">
          <label>Tamanhos<input name="sizes" value="${esc(p.sizes.join(", "))}" placeholder="Ex.: 40, 41, 42 ou M, G"></label>
          <label>Selo<input name="badge" value="${esc(p.badge || "")}" placeholder="Novo, Hype, Raro, 1/1…"></label>
          <label>Posição<input name="sort_order" type="number" value="${p.sort_order}" title="Menor número aparece primeiro"></label>
        </div>
        <label>Descrição<textarea name="description" rows="4">${esc(p.description)}</textarea></label>
        <label>Link do post no Instagram<input name="ig_url" value="${esc(p.ig_url || "")}" placeholder="https://www.instagram.com/p/…"></label>
        <label class="check"><input type="checkbox" name="visible" ${p.visible ? "checked" : ""}> Mostrar no site</label>
        <div class="photos-label">Fotos <small>(a primeira é a capa · use as setas para reordenar)</small></div>
        <div class="photos" id="photos"></div>
        <label class="btn btn-outline upload">+ Adicionar fotos<input type="file" id="files" accept="image/*" multiple hidden></label>
        <div class="modal-foot">
          ${isNew ? "" : `<button type="button" class="link-btn danger" id="del">Excluir produto</button>`}
          <span></span>
          <button type="button" class="btn btn-outline" data-close>Cancelar</button>
          <button class="btn btn-solid" id="save">Salvar</button>
        </div>
      </form>`);

    const drawPhotos = () => {
      document.getElementById("photos").innerHTML = images.map((im, i) => `
        <div class="ph"><img src="${IMG(im)}" alt="">${i === 0 ? `<span class="cover">Capa</span>` : ""}
          <div class="ph-ctl"><button type="button" data-mv="${i}" data-d="-1" ${i ? "" : "disabled"}>‹</button>
          <button type="button" data-rm="${i}">Remover</button>
          <button type="button" data-mv="${i}" data-d="1" ${i < images.length - 1 ? "" : "disabled"}>›</button></div></div>`).join("")
        || `<p class="muted small">Nenhuma foto ainda.</p>`;
    };
    drawPhotos();

    const box = document.getElementById("modal-box");
    box.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModal));
    document.getElementById("photos").addEventListener("click", (e) => {
      const mv = e.target.closest("[data-mv]"), rm = e.target.closest("[data-rm]");
      if (mv) { const i = +mv.dataset.mv, j = i + +mv.dataset.d; [images[i], images[j]] = [images[j], images[i]]; drawPhotos(); }
      if (rm) { images.splice(+rm.dataset.rm, 1); drawPhotos(); }
    });

    const form = document.getElementById("pf");
    const saveBtn = document.getElementById("save");
    document.getElementById("files").addEventListener("change", async (e) => {
      const files = [...e.target.files]; e.target.value = "";
      const folder = p.id || slug(`${form.brand.value} ${form.name.value}`) || "novo";
      saveBtn.disabled = true;
      for (const file of files) {
        try {
          toast(`Enviando ${file.name}…`);
          const blob = await resize(file, 1200, 0.85);
          const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
          const { error } = await st.sb.storage.from("produtos").upload(path, blob, { contentType: "image/jpeg" });
          if (error) throw error;
          images.push(st.sb.storage.from("produtos").getPublicUrl(path).data.publicUrl);
          drawPhotos();
        } catch (err) { fail(err); }
      }
      saveBtn.disabled = false; toast("Fotos enviadas — clique em Salvar");
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const row = {
        brand: f.get("brand").trim(), name: f.get("name").trim(), category: f.get("category"),
        price: numOrNull(f.get("price")), old_price: numOrNull(f.get("old_price")), status: f.get("status"),
        sizes: f.get("sizes").split(",").map((s) => s.trim()).filter(Boolean),
        badge: f.get("badge").trim() || null, sort_order: Number(f.get("sort_order")) || 0,
        description: f.get("description").trim(), ig_url: f.get("ig_url").trim() || null,
        visible: form.visible.checked, images
      };
      if ([row.price, row.old_price].some((v) => v != null && isNaN(v))) return toast("Preço inválido. Use só números, ex.: 2499");
      saveBtn.disabled = true;
      let res;
      if (isNew) {
        let id = slug(`${row.brand} ${row.name}`) || "produto";
        if (products.some((x) => x.id === id)) id += "-" + Date.now().toString(36);
        res = await st.sb.from("products").insert({ id, ...row });
      } else res = await st.sb.from("products").update(row).eq("id", p.id);
      saveBtn.disabled = false;
      if (res.error) return fail(res.error);
      toast("Produto salvo"); closeModal(); tabProducts();
    });

    document.getElementById("del")?.addEventListener("click", async () => {
      if (!confirm(`Excluir “${p.name}” definitivamente? Dica: para só esconder, marque como Vendido ou desmarque “Mostrar no site”.`)) return;
      const { error } = await st.sb.from("products").delete().eq("id", p.id);
      if (error) return fail(error);
      const own = p.images.filter((u) => u.includes("/storage/v1/object/public/produtos/")).map((u) => decodeURIComponent(u.split("/produtos/")[1]));
      if (own.length) await st.sb.storage.from("produtos").remove(own);
      toast("Produto excluído"); closeModal(); tabProducts();
    });
  }

  // Reduz a foto no navegador antes de enviar (fotos de celular ficam leves)
  function resize(file, max, quality) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        c.toBlob((b) => (b ? resolve(b) : reject(new Error("Não foi possível ler a imagem"))), "image/jpeg", quality);
      };
      img.onerror = () => reject(new Error("Formato de imagem não suportado (use JPG ou PNG)"));
      img.src = URL.createObjectURL(file);
    });
  }

  /* =================== PROMOÇÕES =================== */
  const toLocal = (iso) => (iso ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : "");
  const dt = (iso) => (iso ? new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "—");

  async function tabPromos() {
    body().innerHTML = `<p class="muted">Carregando…</p>`;
    if (!products.length) await loadProducts();
    const { data, error } = await st.sb.from("promotions").select("*").order("created_at", { ascending: false });
    if (error) return fail(error);
    promos = data;
    const scope = (pr) => pr.product_ids?.length ? `${pr.product_ids.length} produto(s)` : pr.category ? CAT[pr.category] : "Todo o site";
    body().innerHTML = `
      <div class="adm-bar"><p class="muted small" style="flex:1">A promoção aplica o desconto sobre o preço dos produtos (produtos “Sob consulta” não mudam). O preço original aparece riscado e o título vai para a faixa do topo do site.</p>
        <button class="btn btn-red" id="new-promo">+ Nova promoção</button></div>
      <div class="adm-table">${promos.map((pr) => `
        <div class="adm-row promo-row">
          <div class="adm-name"><b>${esc(pr.title)} · ${Number(pr.percent)}% OFF</b><span>${scope(pr)}</span><small>${dt(pr.starts_at)} até ${dt(pr.ends_at)}</small></div>
          <span class="pill ${ASDB.isActive(pr) ? "on" : ""}">${ASDB.isActive(pr) ? "No ar" : pr.active ? "Agendada/encerrada" : "Pausada"}</span>
          <button class="btn btn-outline sm" data-toggle="${pr.id}">${pr.active ? "Pausar" : "Ativar"}</button>
          <button class="btn btn-outline sm" data-edit-promo="${pr.id}">Editar</button>
        </div>`).join("") || `<p class="empty">Nenhuma promoção criada.</p>`}</div>`;
    document.getElementById("new-promo").addEventListener("click", () => promoEditor(null));
    body().querySelectorAll("[data-edit-promo]").forEach((b) => b.addEventListener("click", () => promoEditor(promos.find((x) => x.id == b.dataset.editPromo))));
    body().querySelectorAll("[data-toggle]").forEach((b) => b.addEventListener("click", async () => {
      const pr = promos.find((x) => x.id == b.dataset.toggle);
      const { error } = await st.sb.from("promotions").update({ active: !pr.active }).eq("id", pr.id);
      error ? fail(error) : tabPromos();
    }));
  }

  function promoEditor(pr) {
    const isNew = !pr;
    pr = pr || { title: "", percent: 10, category: null, product_ids: [], starts_at: null, ends_at: null, active: true };
    const priced = products.filter((p) => p.price != null);
    openModal(`
      <div class="modal-head"><h3>${isNew ? "Nova promoção" : "Editar promoção"}</h3><button class="x" data-close>×</button></div>
      <form class="form adm-form" id="prf">
        <div class="two"><label>Título<input name="title" value="${esc(pr.title)}" required placeholder="Ex.: Black Friday"></label>
          <label>Desconto (%)<input name="percent" type="number" min="1" max="89" step="0.5" value="${Number(pr.percent)}" required></label></div>
        <div class="two"><label>Início<input name="starts_at" type="datetime-local" value="${toLocal(pr.starts_at)}"></label>
          <label>Fim<input name="ends_at" type="datetime-local" value="${toLocal(pr.ends_at)}"></label></div>
        <label>Vale para<select name="category"><option value="">Todo o site</option>${Object.entries(CAT).map(([k, v]) => `<option value="${k}" ${pr.category === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
        <div class="photos-label">Ou escolha produtos específicos <small>(se marcar algum, a opção acima é ignorada)</small></div>
        <div class="pick">${priced.map((p) => `<label class="check"><input type="checkbox" name="pid" value="${esc(p.id)}" ${pr.product_ids.includes(p.id) ? "checked" : ""}> ${esc(p.brand)} — ${esc(p.name)} <small>${fmt(Number(p.price))}</small></label>`).join("")
          || `<p class="muted small">Nenhum produto com preço cadastrado. Promoções só afetam produtos com preço.</p>`}</div>
        <label class="check"><input type="checkbox" name="active" ${pr.active ? "checked" : ""}> Ativa</label>
        <div class="modal-foot">
          ${isNew ? "" : `<button type="button" class="link-btn danger" id="del-promo">Excluir</button>`}<span></span>
          <button type="button" class="btn btn-outline" data-close>Cancelar</button><button class="btn btn-solid">Salvar</button>
        </div>
      </form>`);
    const box = document.getElementById("modal-box");
    box.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModal));
    const form = document.getElementById("prf");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const row = {
        title: f.get("title").trim(), percent: Number(f.get("percent")), category: f.get("category") || null,
        product_ids: f.getAll("pid"), active: form.active.checked,
        starts_at: f.get("starts_at") ? new Date(f.get("starts_at")).toISOString() : null,
        ends_at: f.get("ends_at") ? new Date(f.get("ends_at")).toISOString() : null
      };
      const res = isNew ? await st.sb.from("promotions").insert(row) : await st.sb.from("promotions").update(row).eq("id", pr.id);
      if (res.error) return fail(res.error);
      toast("Promoção salva"); closeModal(); tabPromos();
    });
    document.getElementById("del-promo")?.addEventListener("click", async () => {
      if (!confirm("Excluir esta promoção?")) return;
      const { error } = await st.sb.from("promotions").delete().eq("id", pr.id);
      if (error) return fail(error);
      closeModal(); tabPromos();
    });
  }

  /* =================== CONSULTAS =================== */
  async function tabInquiries() {
    body().innerHTML = `<p class="muted">Carregando…</p>`;
    const [{ data, error }, { data: profs }] = await Promise.all([
      st.sb.from("inquiries").select("*").order("created_at", { ascending: false }).limit(200),
      st.sb.from("profiles").select("id,full_name,email,phone,instagram")
    ]);
    if (error) return fail(error);
    const who = Object.fromEntries((profs || []).map((p) => [p.id, p]));
    const ST = { novo: "Nova", respondido: "Respondida", vendido: "Vendida", cancelado: "Cancelada" };
    body().innerHTML = `<p class="muted small" style="margin-bottom:16px">Listas que clientes logados enviaram pelo Instagram.</p>
      <div class="adm-table">${data.map((q) => {
        const c = who[q.user_id] || {};
        return `<div class="adm-row inq-row">
          <div class="adm-name"><b>${esc(c.full_name || c.email || "Cliente")}</b>
            <small>${new Date(q.created_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}${c.instagram ? " · " + esc(c.instagram) : ""}${c.phone ? " · " + esc(c.phone) : ""}</small>
            <ul>${q.items.map((i) => `<li>${esc(i.brand || "")} — ${esc(i.name || i.id)}${i.size ? ` (tam. ${esc(i.size)})` : ""}</li>`).join("")}</ul></div>
          <select data-inq="${q.id}">${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${q.status === k ? "selected" : ""}>${v}</option>`).join("")}</select>
        </div>`;
      }).join("") || `<p class="empty">Nenhuma consulta ainda.</p>`}</div>`;
    body().onchange = async (e) => {
      const s = e.target.closest("[data-inq]"); if (!s) return;
      const { error } = await st.sb.from("inquiries").update({ status: s.value }).eq("id", s.dataset.inq);
      error ? fail(error) : toast("Consulta atualizada");
    };
  }

  /* =================== CLIENTES =================== */
  async function tabClients() {
    body().innerHTML = `<p class="muted">Carregando…</p>`;
    const { data, error } = await st.sb.from("profiles").select("*").order("created_at", { ascending: false });
    if (error) return fail(error);
    body().innerHTML = `<p class="muted small" style="margin-bottom:16px">${data.length} conta(s) cadastrada(s).</p>
      <div class="adm-table">${data.map((c) => `
        <div class="adm-row client-row">
          <div class="adm-name"><b>${esc(c.full_name || "—")}${c.role === "dono" ? ` <span class="pill on">Dono</span>` : ""}</b><span>${esc(c.email || "")}</span></div>
          <span>${esc(c.phone || "")}</span><span>${esc(c.instagram || "")}</span><span>${esc(c.city || "")}</span>
          <small>${new Date(c.created_at).toLocaleDateString("pt-BR")}</small>
        </div>`).join("")}</div>`;
  }
})();

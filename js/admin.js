/* RL DEV · Soluções tecnológicas — Site Advanced Style */
/* Painel do dono: produtos, preços, fotos, medidas, promoções, consultas, encomendas, Lista VIP, feedbacks, clientes e ajustes */
(function () {
  const root = document.getElementById("admin");
  const { esc, fmt, IMG, toast, CONDITIONS, INCLUDED } = window.AS;
  const SC = window.SIZECHARTS;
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
        <button data-tab="produtos">Produtos</button><button data-tab="relatorios">Relatórios</button><button data-tab="promocoes">Promoções</button>
        <button data-tab="consultas">Consultas</button><button data-tab="encomendas">Encomendas</button><button data-tab="avisos">Avisos</button>
        <button data-tab="vip">Lista VIP</button><button data-tab="feedbacks">Feedbacks</button>
        <button data-tab="clientes">Clientes</button><button data-tab="textos">Textos</button><button data-tab="ajustes">Ajustes</button>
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
  // Link de WhatsApp para avisar o cliente (número no formato brasileiro)
  const waTo = (contact, text) => { const n = String(contact || "").replace(/\D/g, ""); if (n.length < 10) return ""; return `https://wa.me/${n.length <= 11 ? "55" + n : n}?text=${encodeURIComponent(text)}`; };
  const siteUrl = (path) => new URL(path, location.href).href;
  // E-mail pronto (quando o cliente não tem WhatsApp)
  const mailTo = (email, subject, text) => /@/.test(email || "") ? `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}` : "";
  // Botão de apagar (com confirmação) usado em consultas, encomendas e avisos
  const delBtn = (kind, id) => `<button class="link-btn danger" data-del="${kind}" data-id="${id}">Apagar</button>`;
  async function delRow(kind, id, again) {
    const T = { inq: ["inquiries", "esta consulta"], req: ["requests", "esta encomenda"], alert: ["alerts", "este aviso"] }[kind];
    if (!confirm(`Apagar ${T[1]}? Não dá para desfazer.`)) return;
    const { data, error } = await st.sb.from(T[0]).delete().eq("id", id).select("id");
    if (error) return fail(error);
    if (!data?.length) return toast("Sem permissão para apagar. Rode o supabase/schema.sql atualizado.");
    toast("Apagado"); again();
  }
  const closeModal = () => document.getElementById("modal").classList.remove("open");
  const openModal = (html) => { document.getElementById("modal-box").innerHTML = html; document.getElementById("modal").classList.add("open"); };
  const fail = (error) => { console.error(error); toast("Erro: " + (error.message || error)); };

  function show() {
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
    body().onchange = null; body().onclick = null;
    ({ produtos: tabProducts, relatorios: tabReports, promocoes: tabPromos, consultas: tabInquiries, encomendas: tabRequests, avisos: tabAlerts, vip: tabVip, feedbacks: tabFeedbacks, clientes: tabClients, textos: tabTexts, ajustes: tabSettings })[tab]();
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
      condition: "ds", included: [], availability: "pronta", lead_time: "", measurements: null, release_at: null, early_access: false,
      sort_order: products.length ? Math.min(...products.map((x) => x.sort_order)) - 10 : 0 };
    let images = [...p.images];
    let mt = p.measurements ? JSON.parse(JSON.stringify(p.measurements)) : null; // null = tabela automática

    openModal(`
      <div class="modal-head"><h3>${isNew ? "Novo produto" : "Editar produto"}</h3><button class="x" data-close>×</button></div>
      <form class="form adm-form" id="pf">
        <div class="two"><label>Marca<input name="brand" value="${esc(p.brand)}" required placeholder="Ex.: Jordan x Travis Scott"></label>
          <label>Categoria<select name="category">${Object.entries(CAT).map(([k, v]) => `<option value="${k}" ${p.category === k ? "selected" : ""}>${v}</option>`).join("")}</select></label></div>
        <label>Nome do produto<input name="name" value="${esc(p.name)}" required placeholder="Ex.: Air Jordan 1 Low OG “Black Phantom”"></label>
        <div class="three">
          <label>Preço (R$)<input name="price" inputmode="decimal" value="${p.price ?? ""}" placeholder="Vazio = Sob consulta"></label>
          <label class="check" style="grid-column:1/-1;order:9"><input type="checkbox" name="price_from" ${p.price_from ? "checked" : ""}> Mostrar como “a partir de” (preço mínimo; o valor final depende do tamanho ou da condição)</label>
          <label>Preço “de” (riscado)<input name="old_price" inputmode="decimal" value="${p.old_price ?? ""}" placeholder="Opcional"></label>
          <label>Status<select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${p.status === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
        </div>
        <div class="three">
          <label>Tamanhos<input name="sizes" value="${esc(p.sizes.join(", "))}" placeholder="Ex.: 40, 41, 42 ou M, G"></label>
          <label>Selo<input name="badge" value="${esc(p.badge || "")}" placeholder="Novo, Hype, Raro, 1/1…"></label>
          <label>Posição<input name="sort_order" type="number" value="${p.sort_order}" title="Menor número aparece primeiro"></label>
        </div>
        <div class="three">
          <label>Condição<select name="condition"><option value="">Não informar</option>${Object.entries(CONDITIONS).map(([k, c]) => `<option value="${k}" ${p.condition === k ? "selected" : ""}>${c.label}</option>`).join("")}</select></label>
          <label>Disponibilidade<select name="availability"><option value="pronta" ${p.availability !== "encomenda" ? "selected" : ""}>Pronta entrega</option><option value="encomenda" ${p.availability === "encomenda" ? "selected" : ""}>Sob encomenda</option></select></label>
          <label>Prazo da encomenda<input name="lead_time" value="${esc(p.lead_time || "")}" placeholder="Ex.: 15 a 20 dias"></label>
        </div>
        <div class="photos-label">O que acompanha</div>
        <div class="chk-list">${[...new Set([...INCLUDED, ...(p.included || [])])].map((i) => `<label class="check"><input type="checkbox" name="inc" value="${esc(i)}" ${(p.included || []).includes(i) ? "checked" : ""}> ${esc(i)}</label>`).join("")}</div>
        <label>Outros itens (separe por vírgula)<input name="inc_extra" placeholder="Ex.: chaveiro, adesivo"></label>
        <div class="two">
          <label>Data e hora do drop <small class="muted">(vazio = já disponível)</small><input name="release_at" type="datetime-local" value="${toLocal(p.release_at)}"></label>
          <label class="check" style="align-self:end"><input type="checkbox" name="early_access" ${p.early_access ? "checked" : ""}> Acesso antecipado para clientes cadastrados</label>
        </div>
        <div class="photos-label">Tabela de medidas <small>(preenchida automaticamente pela marca e categoria · edite se a peça tiver medidas próprias)</small></div>
        <div class="mt-wrap" id="mt"></div>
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

    // ---------- Tabela de medidas ----------
    const form0 = document.getElementById("pf");
    const draft = () => ({ brand: form0.brand.value, name: form0.name.value, category: form0.category.value });
    const drawMt = () => {
      const el = document.getElementById("mt");
      const key = SC.suggest(draft());
      if (!mt) {
        const auto = key ? SC.fromKey(key) : null;
        el.innerHTML = auto
          ? `<div class="mt-head"><span class="pill on">Automática</span><b>${esc(auto.title)}</b>${auto.source ? `<span class="muted">· fonte oficial: ${esc(auto.source.name)}</span>` : `<span class="muted">· sem tabela oficial cadastrada para essa marca: preencha as medidas da peça</span>`}</div>
             ${auto.rows.length ? AS.sizeTable(auto) : ""}
             <div class="row-gap"><button type="button" class="btn btn-outline sm" id="mt-edit">${auto.rows.length ? "Editar para esta peça" : "Preencher medidas"}</button></div>`
          : `<p class="muted small">Kits não usam tabela de medidas.</p><div class="row-gap"><button type="button" class="btn btn-outline sm" id="mt-edit">Criar tabela mesmo assim</button></div>`;
        el.querySelector("#mt-edit").onclick = () => {
          mt = SC.fromKey(key || "peca-roupa"); mt.edited = true;
          if (!mt.rows.length) mt.rows = [mt.columns.map(() => "")];
          drawMt();
        };
        return;
      }
      el.innerHTML = `<div class="mt-head"><span class="pill">Personalizada</span>
          <label style="flex-direction:row;align-items:center;gap:6px">Começar de: <select id="mt-base"><option value="">—</option>${Object.entries(SC.CHARTS).map(([k, c]) => `<option value="${k}">${esc(c.title)}</option>`).join("")}</select></label>
          <button type="button" class="link-btn" id="mt-auto">Voltar para a automática</button></div>
        <label>Título<input id="mt-title" value="${esc(mt.title || "")}"></label>
        <div class="mt-grid"><table>
          <tr>${mt.columns.map((c, j) => `<th><input data-c="${j}" value="${esc(c)}"></th>`).join("")}<th><button type="button" data-addcol title="Adicionar coluna">+</button></th></tr>
          ${mt.rows.map((r, i) => `<tr>${mt.columns.map((_, j) => `<td><input data-r="${i}" data-c="${j}" value="${esc(r[j] ?? "")}"></td>`).join("")}<td><button type="button" data-delrow="${i}" title="Remover linha">×</button></td></tr>`).join("")}
        </table></div>
        <div class="row-gap"><button type="button" class="btn btn-outline sm" data-addrow>+ Linha</button><button type="button" class="btn btn-outline sm" data-delcol>− Última coluna</button></div>
        <label>Observação (aparece abaixo da tabela)<input id="mt-note" value="${esc(mt.note || "")}" placeholder="Ex.: medidas da peça deitada, em cm. Forma pequena: peça um número acima."></label>`;
      el.querySelector("#mt-auto").onclick = () => { mt = null; drawMt(); };
      el.querySelector("#mt-base").onchange = (e) => { if (e.target.value) { mt = SC.fromKey(e.target.value); mt.edited = true; if (!mt.rows.length) mt.rows = [mt.columns.map(() => "")]; drawMt(); } };
      el.querySelector("#mt-title").oninput = (e) => (mt.title = e.target.value);
      el.querySelector("#mt-note").oninput = (e) => (mt.note = e.target.value);
      el.querySelector(".mt-grid").oninput = (e) => {
        const t = e.target; if (t.dataset.c == null) return;
        if (t.dataset.r == null) mt.columns[+t.dataset.c] = t.value; else mt.rows[+t.dataset.r][+t.dataset.c] = t.value;
      };
      el.onclick = (e) => {
        if (e.target.closest("[data-addrow]")) { mt.rows.push(mt.columns.map(() => "")); drawMt(); }
        if (e.target.closest("[data-addcol]")) { mt.columns.push("Nova coluna"); mt.rows.forEach((r) => r.push("")); drawMt(); }
        if (e.target.closest("[data-delcol]") && mt.columns.length > 1) { mt.columns.pop(); mt.rows.forEach((r) => r.pop()); drawMt(); }
        const dr = e.target.closest("[data-delrow]"); if (dr) { mt.rows.splice(+dr.dataset.delrow, 1); drawMt(); }
      };
    };
    drawMt();
    ["brand", "name", "category"].forEach((n) => form0[n].addEventListener("change", () => { if (!mt) drawMt(); }));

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
        visible: form.visible.checked, images,
        condition: f.get("condition") || null, availability: f.get("availability"), lead_time: f.get("lead_time").trim() || null,
        included: [...f.getAll("inc"), ...f.get("inc_extra").split(",").map((s) => s.trim()).filter(Boolean)],
        release_at: f.get("release_at") ? new Date(f.get("release_at")).toISOString() : null,
        early_access: form.early_access.checked, price_from: form.price_from.checked,
        measurements: mt ? { ...mt, rows: mt.rows.filter((r) => r.some((v) => String(v).trim())), edited: true } : null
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
      toast("Promoção excluída"); closeModal(); tabPromos();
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
    body().innerHTML = `<p class="muted small" style="margin-bottom:16px">Listas que clientes logados enviaram pelo WhatsApp ou Instagram.</p>
      <div class="adm-table">${data.map((q) => {
        const c = who[q.user_id] || {};
        return `<div class="adm-row inq-row">
          <div class="adm-name"><b>${esc(c.full_name || c.email || "Cliente")}</b>
            <small>${q.channel === "whatsapp" ? "WhatsApp · " : "Instagram · "}${new Date(q.created_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}${c.email ? " · " + esc(c.email) : ""}${c.instagram ? " · " + esc(c.instagram) : ""}${c.phone ? " · " + esc(c.phone) : ""}</small>
            <ul>${q.items.map((i) => `<li>${esc(i.brand || "")} — ${esc(i.name || i.id)}${i.size ? ` (tam. ${esc(i.size)})` : ""}</li>`).join("")}</ul></div>
          <div class="adm-acts">${!waTo(c.phone, "x") && mailTo(c.email, "x", "x") ? `<a class="btn btn-outline sm" href="${mailTo(c.email, "Sua lista na Advanced Style", `Olá${c.full_name ? ", " + c.full_name.split(" ")[0] : ""}! Aqui é da Advanced Style. Recebemos sua lista pelo site:\n${q.items.map((i) => `• ${i.brand || ""} — ${i.name || i.id}${i.size ? " (tam. " + i.size + ")" : ""}`).join("\n")}\n\n`)}">Responder por e-mail</a>` : ""}${waTo(c.phone, `Olá${c.full_name ? ", " + c.full_name.split(" ")[0] : ""}! Aqui é da Advanced Style. Recebemos sua lista pelo site:\n${q.items.map((i) => `• ${i.brand || ""} — ${i.name || i.id}${i.size ? " (tam. " + i.size + ")" : ""}`).join("\n")}\n`) ? `<a class="btn btn-wa sm" target="_blank" rel="noopener" href="${waTo(c.phone, `Olá${c.full_name ? ", " + c.full_name.split(" ")[0] : ""}! Aqui é da Advanced Style. Recebemos sua lista pelo site:\n${q.items.map((i) => `• ${i.brand || ""} — ${i.name || i.id}${i.size ? " (tam. " + i.size + ")" : ""}`).join("\n")}\n`)}">Responder no WhatsApp</a>` : ""}
          <select data-inq="${q.id}">${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${q.status === k ? "selected" : ""}>${v}</option>`).join("")}</select>${delBtn("inq", q.id)}</div>
        </div>`;
      }).join("") || `<p class="empty">Nenhuma consulta ainda.</p>`}</div>`;
    body().onclick = (e) => { const b = e.target.closest("[data-del]"); if (b) delRow(b.dataset.del, b.dataset.id, tabInquiries); };
    body().onchange = async (e) => {
      const s = e.target.closest("[data-inq]"); if (!s) return;
      const { error } = await st.sb.from("inquiries").update({ status: s.value }).eq("id", s.dataset.inq);
      error ? fail(error) : toast("Consulta atualizada");
    };
  }

  /* =================== ENCOMENDAS =================== */
  async function tabRequests() {
    body().innerHTML = `<p class="muted">Carregando…</p>`;
    const { data, error } = await st.sb.from("requests").select("*").order("created_at", { ascending: false }).limit(300);
    if (error) return fail(error);
    const ST = { novo: "Novo", buscando: "Buscando", encontrado: "Encontrado", concluido: "Concluído", cancelado: "Cancelado" };
    const waOf = (c) => { const n = c.replace(/\D/g, ""); return n.length >= 10 ? `https://wa.me/${n.length <= 11 ? "55" + n : n}` : ""; };
    body().innerHTML = `<p class="muted small" style="margin-bottom:16px">Pedidos feitos na página “Não achou? A gente traz”.</p>
      <div class="adm-table">${data.map((r) => `<div class="adm-row req-row">
        <div class="adm-name"><b>${esc(r.item)}${r.size ? ` · tam. ${esc(r.size)}` : ""}</b>
          <span>${esc(r.name)} · ${waOf(r.contact) ? `<a href="${waOf(r.contact)}" target="_blank" rel="noopener" style="text-decoration:underline">${esc(r.contact)}</a>` : esc(r.contact)}</span>
          <small>${dt(r.created_at)}${r.budget ? " · orçamento: " + esc(r.budget) : ""}</small>${r.notes ? `<small>${esc(r.notes)}</small>` : ""}</div>
        <div class="adm-acts">${waTo(r.contact, "x") ? `<a class="btn btn-wa sm" target="_blank" rel="noopener" href="${waTo(r.contact, `Olá, ${r.name.split(" ")[0]}! Aqui é da Advanced Style, sobre a sua encomenda: ${r.item}${r.size ? " (tam. " + r.size + ")" : ""}.\n`)}">Avisar no WhatsApp</a>` : ""}
        <select data-req="${r.id}">${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${r.status === k ? "selected" : ""}>${v}</option>`).join("")}</select>${!waTo(r.contact, "x") && mailTo(r.contact, "x", "x") ? `<a class="btn btn-outline sm" href="${mailTo(r.contact, "Sua encomenda na Advanced Style", `Olá, ${r.name.split(" ")[0]}! Aqui é da Advanced Style, sobre a sua encomenda: ${r.item}${r.size ? " (tam. " + r.size + ")" : ""}.\n\n`)}">Responder por e-mail</a>` : ""}${delBtn("req", r.id)}</div>
      </div>`).join("") || `<p class="empty">Nenhuma encomenda ainda.</p>`}</div>`;
    body().onclick = (e) => { const b = e.target.closest("[data-del]"); if (b) delRow(b.dataset.del, b.dataset.id, tabRequests); };
    body().onchange = async (e) => {
      const s = e.target.closest("[data-req]"); if (!s) return;
      const { error } = await st.sb.from("requests").update({ status: s.value }).eq("id", s.dataset.req);
      error ? fail(error) : toast("Encomenda atualizada");
    };
  }

  /* =================== AVISOS DE REPOSIÇÃO =================== */
  async function tabAlerts() {
    body().innerHTML = `<p class="muted">Carregando…</p>`;
    if (!products.length) await loadProducts();
    const { data, error } = await st.sb.from("alerts").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) return fail(error);
    const pn = (id) => { const x = products.find((p) => p.id === id); return x ? `${x.brand} — ${x.name}` : "Peça removida"; };
    body().innerHTML = `<p class="muted small" style="margin-bottom:16px">Clientes que tocaram em “Me avise quando chegar” em peças vendidas ou drops. Quando a peça chegar, avise pelo WhatsApp e marque como avisado.</p>
      <div class="adm-table">${data.map((al) => {
        const link = waTo(al.contact, `Olá, ${al.name.split(" ")[0]}! Aqui é da Advanced Style. Você pediu para avisar sobre: ${pn(al.product_id)}${al.size ? " (tam. " + al.size + ")" : ""}. Chegou! Veja: ${siteUrl("produto.html?id=" + encodeURIComponent(al.product_id || ""))}`);
        return `<div class="adm-row req-row ${al.notified ? "hidden-row" : ""}">
          <div class="adm-name"><b>${esc(pn(al.product_id))}${al.size ? " · tam. " + esc(al.size) : ""}</b><span>${esc(al.name)} · ${esc(al.contact)}</span><small>${dt(al.created_at)}${al.notified ? " · avisado" : ""}</small></div>
          <div class="adm-acts">${link ? `<a class="btn btn-wa sm" target="_blank" rel="noopener" href="${link}">Avisar no WhatsApp</a>` : /@/.test(al.contact) ? `<a class="btn btn-outline sm" href="${mailTo(al.contact, "Chegou! · Advanced Style", `Olá, ${al.name.split(" ")[0]}! Aqui é da Advanced Style. Você pediu para avisar sobre: ${pn(al.product_id)}${al.size ? " (tam. " + al.size + ")" : ""}. Chegou! Veja: ${siteUrl("produto.html?id=" + encodeURIComponent(al.product_id || ""))}`)}">Avisar por e-mail</a>` : ""}
            <button class="btn btn-outline sm" data-notified="${al.id}" data-v="${!al.notified}">${al.notified ? "Desmarcar" : "Marcar avisado"}</button>${delBtn("alert", al.id)}</div>
        </div>`;
      }).join("") || `<p class="empty">Nenhum pedido de aviso ainda.</p>`}</div>`;
    body().onclick = (e) => { const b = e.target.closest("[data-del]"); if (b) delRow(b.dataset.del, b.dataset.id, tabAlerts); };
    body().querySelectorAll("[data-notified]").forEach((b) => b.addEventListener("click", async () => {
      const { error } = await st.sb.from("alerts").update({ notified: b.dataset.v === "true" }).eq("id", b.dataset.notified);
      error ? fail(error) : tabAlerts();
    }));
  }

  /* =================== LISTA VIP =================== */
  async function tabVip() {
    body().innerHTML = `<p class="muted">Carregando…</p>`;
    const { data, error } = await st.sb.from("subscribers").select("*").order("created_at", { ascending: false });
    if (error) return fail(error);
    body().innerHTML = `<div class="adm-bar"><p class="muted small" style="flex:1">${data.length} e-mail(s) cadastrados na Lista VIP da página inicial.</p>
        <button class="btn btn-outline sm" id="vip-copy">Copiar e-mails</button><button class="btn btn-outline sm" id="vip-csv">Baixar planilha (CSV)</button></div>
      <div class="adm-table">${data.map((v) => `<div class="adm-row vip-row"><div class="adm-name"><b>${esc(v.email)}</b>${v.name ? `<span>${esc(v.name)}</span>` : ""}</div>
        <small>${dt(v.created_at)}</small><button class="link-btn danger" data-del-vip="${v.id}">Remover</button></div>`).join("") || `<p class="empty">Ninguém na lista ainda.</p>`}</div>`;
    document.getElementById("vip-copy").onclick = async () => { await navigator.clipboard.writeText(data.map((v) => v.email).join(", ")); toast("E-mails copiados"); };
    document.getElementById("vip-csv").onclick = () => {
      const csv = "email;nome;whatsapp;data\n" + data.map((v) => [v.email, v.name || "", v.whatsapp || "", new Date(v.created_at).toLocaleDateString("pt-BR")].join(";")).join("\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })); a.download = "lista-vip-advanced-style.csv"; a.click();
    };
    body().querySelectorAll("[data-del-vip]").forEach((b) => b.addEventListener("click", async () => {
      if (!confirm("Remover este e-mail da Lista VIP?")) return;
      const { error } = await st.sb.from("subscribers").delete().eq("id", b.dataset.delVip);
      error ? fail(error) : tabVip();
    }));
  }

  /* =================== FEEDBACKS =================== */
  async function tabFeedbacks() {
    body().innerHTML = `<p class="muted">Carregando…</p>`;
    const { data, error } = await st.sb.from("testimonials").select("*").order("sort_order").order("created_at", { ascending: false });
    if (error) return fail(error);
    body().innerHTML = `<div class="adm-bar"><p class="muted small" style="flex:1">Publique só feedbacks reais de clientes, com a autorização deles. Aparecem na página Feedbacks.</p>
        <button class="btn btn-red" id="new-fb">+ Novo feedback</button></div>
      <div class="adm-table">${data.map((t) => `<div class="adm-row fb-row ${t.visible ? "" : "hidden-row"}">
        ${t.photo ? `<img src="${esc(IMG(t.photo))}" alt="">` : "<span></span>"}
        <div class="adm-name"><b>${esc(t.name)} · ${"★".repeat(t.rating)}</b><span>${esc(t.text)}</span><small>${esc(t.product || "")}${t.visible ? "" : " · oculto"}</small></div>
        <span></span><button class="btn btn-outline sm" data-edit-fb="${t.id}">Editar</button></div>`).join("") || `<p class="empty">Nenhum feedback cadastrado.</p>`}</div>`;
    document.getElementById("new-fb").onclick = () => fbEditor(null);
    body().querySelectorAll("[data-edit-fb]").forEach((b) => b.addEventListener("click", () => fbEditor(data.find((x) => x.id == b.dataset.editFb))));
  }

  function fbEditor(t) {
    const isNew = !t;
    t = t || { name: "", city: "", text: "", photo: "", product: "", rating: 5, visible: true, sort_order: 0 };
    let photo = t.photo || "";
    openModal(`
      <div class="modal-head"><h3>${isNew ? "Novo feedback" : "Editar feedback"}</h3><button class="x" data-close>×</button></div>
      <form class="form adm-form" id="fbf">
        <div class="two"><label>Nome do cliente<input name="name" value="${esc(t.name)}" required placeholder="Ex.: Lucas M."></label>
          <label>Cidade<input name="city" value="${esc(t.city || "")}" placeholder="Ex.: São Paulo"></label></div>
        <div class="two"><label>Peça comprada<input name="product" value="${esc(t.product || "")}" placeholder="Ex.: Jordan 1 Low Travis Scott"></label>
          <label>Nota<select name="rating">${[5, 4, 3, 2, 1].map((n) => `<option ${t.rating === n ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
        <label>Mensagem<textarea name="text" rows="3">${esc(t.text)}</textarea></label>
        <div class="photos-label">Foto (print da conversa ou foto do cliente com a peça)</div>
        <div class="photos" id="fb-photo"></div>
        <label class="btn btn-outline upload">Escolher foto<input type="file" id="fb-file" accept="image/*" hidden></label>
        <div class="two"><label>Posição<input name="sort_order" type="number" value="${t.sort_order}"></label>
          <label class="check" style="align-self:end"><input type="checkbox" name="visible" ${t.visible ? "checked" : ""}> Mostrar no site</label></div>
        <div class="modal-foot">${isNew ? "" : `<button type="button" class="link-btn danger" id="del-fb">Excluir</button>`}<span></span>
          <button type="button" class="btn btn-outline" data-close>Cancelar</button><button class="btn btn-solid" id="save-fb">Salvar</button></div>
      </form>`);
    const drawPh = () => (document.getElementById("fb-photo").innerHTML = photo ? `<div class="ph"><img src="${esc(IMG(photo))}" alt=""><div class="ph-ctl"><button type="button" id="fb-rm">Remover</button></div></div>` : `<p class="muted small">Sem foto.</p>`);
    drawPh();
    const box = document.getElementById("modal-box");
    box.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModal));
    box.addEventListener("click", (e) => { if (e.target.id === "fb-rm") { photo = ""; drawPh(); } });
    document.getElementById("fb-file").addEventListener("change", async (e) => {
      const file = e.target.files[0]; e.target.value = ""; if (!file) return;
      try {
        toast("Enviando foto…");
        const blob = await resize(file, 1000, 0.85);
        const path = `depoimentos/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
        const { error } = await st.sb.storage.from("produtos").upload(path, blob, { contentType: "image/jpeg" });
        if (error) throw error;
        photo = st.sb.storage.from("produtos").getPublicUrl(path).data.publicUrl; drawPh();
      } catch (err) { fail(err); }
    });
    document.getElementById("fbf").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const row = { name: f.get("name").trim(), city: f.get("city").trim() || null, product: f.get("product").trim() || null, text: f.get("text").trim(),
        rating: Number(f.get("rating")), sort_order: Number(f.get("sort_order")) || 0, visible: e.target.visible.checked, photo: photo || null };
      const res = isNew ? await st.sb.from("testimonials").insert(row) : await st.sb.from("testimonials").update(row).eq("id", t.id);
      if (res.error) return fail(res.error);
      toast("Feedback salvo"); closeModal(); tabFeedbacks();
    });
    document.getElementById("del-fb")?.addEventListener("click", async () => {
      if (!confirm("Excluir este feedback?")) return;
      const { error } = await st.sb.from("testimonials").delete().eq("id", t.id);
      if (error) return fail(error);
      closeModal(); tabFeedbacks();
    });
  }

  /* =================== AJUSTES =================== */
  async function tabSettings() {
    const { data, error } = await st.sb.from("site_settings").select("*").eq("id", 1).maybeSingle();
    if (error) return fail(error);
    const s = data || ASDB.DEFAULT_SETTINGS;
    body().innerHTML = `<form class="form panel narrow" id="setf" style="max-width:560px">
      <h3>Ajustes da loja</h3>
      <label>WhatsApp da loja <small class="muted">(com DDD; ex.: 11 99999-9999)</small><input name="whatsapp" value="${esc(s.whatsapp || "")}" inputmode="tel" placeholder="Vazio = esconde os botões de WhatsApp"></label>
      <div class="two">
        <label>Desconto no Pix (%)<input name="pix_discount" type="number" min="0" max="49" step="0.5" value="${Number(s.pix_discount) || 0}"></label>
        <label>Parcelas sem juros<input name="installments" type="number" min="1" max="24" value="${s.installments}"></label>
      </div>
      <label>Acesso antecipado dos drops (horas antes)<input name="early_access_hours" type="number" min="0" max="168" value="${s.early_access_hours}"></label>
      <p class="muted small">O desconto no Pix e as parcelas aparecem em todos os produtos com preço. Use 0% para não mostrar o Pix e 1 parcela para não mostrar parcelamento.</p>
      <button class="btn btn-solid">Salvar ajustes</button>
    </form>`;
    document.getElementById("setf").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      let wa = f.get("whatsapp").replace(/\D/g, "");
      if (wa && wa.length <= 11) wa = "55" + wa;
      const row = { id: 1, whatsapp: wa || null, pix_discount: Number(f.get("pix_discount")) || 0, installments: Number(f.get("installments")) || 1,
        early_access_hours: Number(f.get("early_access_hours")) || 0, updated_at: new Date().toISOString() };
      const { error } = await st.sb.from("site_settings").update(row).eq("id", 1);
      if (error) return fail(error);
      toast("Ajustes salvos"); tabSettings();
    });
  }

  /* =================== RELATÓRIOS =================== */
  // Números simples a partir das tabelas do banco (nada é enviado para fora)
  let repDays = 30;
  async function tabReports() {
    body().innerHTML = `<p class="muted">Carregando…</p>`;
    if (!products.length) await loadProducts();
    const since = new Date(Date.now() - repDays * 864e5).toISOString();
    const [inq, req, al, vip, prof, wl] = await Promise.all([
      st.sb.from("inquiries").select("created_at,channel,status,items").order("created_at", { ascending: false }).limit(2000),
      st.sb.from("requests").select("created_at,status,item").limit(2000),
      st.sb.from("alerts").select("created_at,product_id,notified").limit(2000),
      st.sb.from("subscribers").select("created_at").limit(5000),
      st.sb.from("profiles").select("created_at,role").limit(5000),
      st.sb.from("wishlist_items").select("product_id").limit(10000)
    ]);
    const err = [inq, req, al, vip, prof, wl].find((r) => r.error); if (err) return fail(err.error);
    const inPeriod = (r) => r.created_at >= since;
    const I = inq.data, Q = req.data, A = al.data, V = vip.data, P = prof.data.filter((p) => p.role !== "dono"), W = wl.data;
    const pn = (id) => { const x = products.find((p) => p.id === id); return x ? `${x.brand} — ${x.name}` : "Peça removida"; };
    // Peças mais procuradas: consultas + listas salvas + avisos
    const score = {};
    const add = (id, k) => { if (!id) return; score[id] = score[id] || { inq: 0, wl: 0, al: 0 }; score[id][k]++; };
    I.filter(inPeriod).forEach((q) => (q.items || []).forEach((i) => add(i.id, "inq")));
    W.forEach((w) => add(w.product_id, "wl"));
    A.filter(inPeriod).forEach((a) => add(a.product_id, "al"));
    const top = Object.entries(score).map(([id, s]) => ({ id, ...s, t: s.inq * 3 + s.al * 2 + s.wl })).sort((a, b) => b.t - a.t).slice(0, 10);
    // Consultas por semana (8 semanas)
    const weeks = [...Array(8)].map((_, i) => { const end = Date.now() - i * 7 * 864e5; return { end, start: end - 7 * 864e5, n: 0 }; }).reverse();
    I.forEach((q) => { const t = Date.parse(q.created_at); const w = weeks.find((w) => t > w.start && t <= w.end); if (w) w.n++; });
    const maxW = Math.max(1, ...weeks.map((w) => w.n));
    const ch = { whatsapp: 0, instagram: 0 }; I.filter(inPeriod).forEach((q) => { ch[q.channel === "whatsapp" ? "whatsapp" : "instagram"]++; });
    const chT = ch.whatsapp + ch.instagram;
    const reqTop = Object.entries(Q.filter(inPeriod).reduce((m, r) => { const k = r.item.trim().toLowerCase(); m[k] = (m[k] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const card = (n, label, sub = "") => `<div class="rep-card"><b>${n}</b><span>${label}</span>${sub ? `<small>${sub}</small>` : ""}</div>`;
    body().innerHTML = `
      <div class="adm-bar"><p class="muted small" style="flex:1">Resumo do site. Os números de período contam o que entrou nos últimos dias escolhidos.</p>
        <select id="rep-days">${[7, 30, 90, 365].map((d) => `<option value="${d}" ${d === repDays ? "selected" : ""}>Últimos ${d} dias</option>`).join("")}</select></div>
      <div class="rep-cards">
        ${card(I.filter(inPeriod).length, "Consultas", "listas enviadas")}
        ${card(Q.filter(inPeriod).length, "Encomendas", `${Q.filter((r) => ["novo", "buscando"].includes(r.status)).length} em aberto (total)`)}
        ${card(A.filter(inPeriod).length, "Avisos pedidos", `${A.filter((a) => !a.notified).length} esperando aviso (total)`)}
        ${card(V.filter(inPeriod).length, "Novos na Lista VIP", `${V.length} no total`)}
        ${card(P.filter(inPeriod).length, "Novos clientes", `${P.length} contas no total`)}
        ${card(products.filter((p) => p.status === "vendido").length, "Peças vendidas", `${products.filter((p) => p.visible && p.status !== "vendido").length} à venda no site`)}
      </div>
      <div class="rep-grid">
        <div class="panel"><h3>Consultas por semana</h3>
          <div class="rep-bars">${weeks.map((w) => `<div title="${w.n} consulta(s)"><i style="height:${Math.round((w.n / maxW) * 100)}%"></i><b>${w.n}</b><small>${new Date(w.end).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}</small></div>`).join("")}</div>
          <p class="muted small">Canal (período): WhatsApp ${chT ? Math.round((ch.whatsapp / chT) * 100) : 0}% · Instagram ${chT ? Math.round((ch.instagram / chT) * 100) : 0}%</p></div>
        <div class="panel"><h3>Peças mais procuradas</h3>
          ${top.length ? `<ol class="rep-top">${top.map((t) => `<li><span>${esc(pn(t.id))}</span><small>${[t.inq && t.inq + " consulta(s)", t.wl && t.wl + " na lista", t.al && t.al + " aviso(s)"].filter(Boolean).join(" · ")}</small></li>`).join("")}</ol>` : `<p class="empty">Ainda sem dados no período.</p>`}
          <p class="muted small">Pontuação: consulta vale 3, aviso 2 e peça salva na lista 1 (listas salvas contam sempre, sem período).</p></div>
        <div class="panel"><h3>Encomendas mais pedidas</h3>
          ${reqTop.length ? `<ol class="rep-top">${reqTop.map(([k, n]) => `<li><span>${esc(k)}</span><small>${n} pedido(s)</small></li>`).join("")}</ol>` : `<p class="empty">Nenhuma encomenda no período.</p>`}</div>
      </div>`;
    document.getElementById("rep-days").onchange = (e) => { repDays = Number(e.target.value); tabReports(); };
  }

  /* =================== TEXTOS DO SITE =================== */
  // Edita os textos de js/conteudo.js (tabela site_pages). Vazio = volta ao texto padrão.
  let textSub = "loja", faqDraft = null;
  const TEXT_HELP = `<p class="muted small">Formatação: deixe uma <b>linha em branco</b> para começar outro parágrafo, use <b>**negrito**</b> e <b>[texto do link](endereço)</b>. Ex.: [Veja a loja](loja.html)</p>`;
  async function tabTexts() {
    const { data, error } = await st.sb.from("site_pages").select("slug,data,updated_at");
    if (error) return fail(error);
    (data || []).forEach((r) => { st.pages[r.slug] = r.data || {}; });
    const saved = Object.fromEntries((data || []).map((r) => [r.slug, r]));
    const SUBS = { loja: "Loja e avisos", faq: "Perguntas frequentes", politicas: "Privacidade e trocas", autenticidade: "Autenticidade" };
    const m = textSub === "faq" && faqDraft ? faqDraft : ASCONTENT.get(textSub);
    const upd = saved[textSub] ? `Editado em ${new Date(saved[textSub].updated_at).toLocaleString("pt-BR")}` : "Usando o texto padrão";
    const ta = (name, val, rows = 4) => `<textarea name="${name}" rows="${rows}">${esc(val || "")}</textarea>`;
    let form = "";
    if (textSub === "loja") form = `
      <label>Frases da faixa do topo <small class="muted">(uma por linha; promoções e Pix entram sozinhos)</small>${ta("announce", m.announce.join("\n"), 5)}</label>
      <div class="two"><label>Cidade (rodapé)<input name="city" value="${esc(m.city)}"></label><label>Texto do botão da loja<input name="store_btn" value="${esc(m.store_btn)}"></label></div>
      <label>Título da seção Loja física <small class="muted">(Enter quebra a linha)</small>${ta("store_title", m.store_title, 2)}</label>
      <label>Texto da seção Loja física${ta("store_text", m.store_text, 3)}</label>
      <div class="two"><label>Endereço <small class="muted">(opcional)</small><input name="address" value="${esc(m.address)}" placeholder="Rua, número · Vila Madalena"></label><label>Horário <small class="muted">(opcional)</small><input name="hours" value="${esc(m.hours)}" placeholder="Seg a sáb, 11h às 19h"></label></div>
      <label>Envio e retirada <small class="muted">(aparece na página de cada produto)</small>${ta("shipping", m.shipping, 3)}</label>
      <label>Pagamento <small class="muted">(página do produto, depois do Pix e das parcelas)</small>${ta("payment", m.payment, 2)}</label>`;
    if (textSub === "politicas") form = `
      <label>Atualizada em<input name="updated" value="${esc(m.updated)}" placeholder="dezembro de 2026"></label>
      <label>Política de privacidade${ta("privacidade", m.privacidade, 14)}</label>
      <label>Trocas e devoluções${ta("trocas", m.trocas, 12)}</label>`;
    if (textSub === "autenticidade") form = `
      <label>Frase de abertura${ta("intro", m.intro, 2)}</label>
      <h4>Como verificamos (4 passos)</h4>
      ${[0, 1, 2, 3].map((i) => `<div class="two"><label>Passo ${i + 1}<input name="st${i}" value="${esc(m.steps[i]?.title || "")}"></label><label>Explicação${ta("sx" + i, m.steps[i]?.text, 2)}</label></div>`).join("")}
      <label>Fotos reais${ta("fotos", m.fotos, 4)}</label>
      <label>Garantia${ta("garantia", m.garantia, 3)}</label>
      <h4>Escala de condição</h4>
      ${Object.entries(CONDITIONS).map(([k, c]) => `<label>${c.label}${ta("co_" + k, (m.conditions || {})[k] || c.text, 2)}</label>`).join("")}`;
    if (textSub === "faq") form = `
      <label>Frase de abertura<input name="intro" value="${esc(m.intro)}"></label>
      <div id="faq-ed">${m.sections.map((s, si) => `<div class="panel faq-sec" data-si="${si}">
        <div class="adm-bar"><input class="fs-title" value="${esc(s.title)}" placeholder="Título do grupo"><button type="button" class="btn btn-outline btn-sm" data-act="up">↑</button><button type="button" class="btn btn-outline btn-sm" data-act="down">↓</button><button type="button" class="btn btn-outline btn-sm" data-act="del-sec">Apagar grupo</button></div>
        ${(s.items || []).map((it) => `<div class="faq-it"><input class="fi-q" value="${esc(it.q)}" placeholder="Pergunta"><textarea class="fi-a" rows="3" placeholder="Resposta">${esc(it.a)}</textarea><button type="button" class="link-btn" data-act="del-q">Apagar pergunta</button></div>`).join("")}
        <button type="button" class="btn btn-outline btn-sm" data-act="add-q">+ Pergunta</button></div>`).join("")}</div>
      <button type="button" class="btn btn-outline" data-act="add-sec">+ Grupo de perguntas</button>`;
    body().innerHTML = `<div class="tabs sub" id="text-subs">${Object.entries(SUBS).map(([k, v]) => `<button data-sub="${k}" class="${k === textSub ? "on" : ""}">${v}</button>`).join("")}</div>
      <form class="form panel" id="textf" style="max-width:820px"><h3>${SUBS[textSub]}</h3><p class="muted small">${upd}. As mudanças aparecem no site assim que você salvar.</p>${TEXT_HELP}${form}
      <div class="row-gap"><button class="btn btn-solid">Salvar textos</button>${saved[textSub] ? '<button type="button" class="btn btn-outline" id="text-reset">Voltar ao texto padrão</button>' : ""}</div></form>`;
    document.getElementById("text-subs").addEventListener("click", (e) => { const b = e.target.closest("[data-sub]"); if (b) { textSub = b.dataset.sub; faqDraft = null; tabTexts(); } });
    const f = document.getElementById("textf");
    // FAQ: lê o editor para o modelo
    const readFaq = () => [...f.querySelectorAll(".faq-sec")].map((sec) => ({ title: sec.querySelector(".fs-title").value.trim(),
      items: [...sec.querySelectorAll(".faq-it")].map((it) => ({ q: it.querySelector(".fi-q").value.trim(), a: it.querySelector(".fi-a").value.trim() })) }));
    if (textSub === "faq") f.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      const secs = readFaq(), sec = b.closest(".faq-sec"), si = sec ? Number(sec.dataset.si) : -1;
      const act = b.dataset.act;
      if (act === "add-sec") secs.push({ title: "Novo grupo", items: [{ q: "", a: "" }] });
      if (act === "del-sec" && confirm("Apagar este grupo e as perguntas dele?")) secs.splice(si, 1);
      if (act === "up" && si > 0) secs.splice(si - 1, 0, secs.splice(si, 1)[0]);
      if (act === "down" && si < secs.length - 1) secs.splice(si + 1, 0, secs.splice(si, 1)[0]);
      if (act === "add-q") secs[si].items.push({ q: "", a: "" });
      if (act === "del-q") { const its = [...sec.querySelectorAll(".faq-it")]; secs[si].items.splice(its.indexOf(b.closest(".faq-it")), 1); }
      faqDraft = { intro: f.elements.intro.value, sections: secs }; // rascunho: só vai para o site ao salvar
      tabTexts();
    });
    const resetBtn = document.getElementById("text-reset");
    if (resetBtn) resetBtn.onclick = async () => {
      if (!confirm("Voltar ao texto padrão? O texto que você escreveu nesta parte será descartado.")) return;
      const { error } = await st.sb.from("site_pages").delete().eq("slug", textSub);
      if (error) return fail(error);
      delete st.pages[textSub]; faqDraft = null; toast("Texto padrão restaurado"); tabTexts();
    };
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const v = (n) => (f.elements[n] ? f.elements[n].value.trim() : "");
      let d = {};
      if (textSub === "loja") d = { announce: v("announce").split("\n").map((x) => x.trim()).filter(Boolean), city: v("city"), store_btn: v("store_btn"), store_title: v("store_title"), store_text: v("store_text"), address: v("address"), hours: v("hours"), shipping: v("shipping"), payment: v("payment") };
      if (textSub === "politicas") d = { updated: v("updated"), privacidade: v("privacidade"), trocas: v("trocas") };
      if (textSub === "autenticidade") d = { intro: v("intro"), steps: [0, 1, 2, 3].map((i) => ({ title: v("st" + i), text: v("sx" + i) })).filter((x) => x.title || x.text), fotos: v("fotos"), garantia: v("garantia"),
        conditions: Object.fromEntries(Object.keys(CONDITIONS).map((k) => [k, v("co_" + k)])) };
      if (textSub === "faq") d = { intro: v("intro"), sections: readFaq().map((s) => ({ ...s, items: s.items.filter((i) => i.q && i.a) })).filter((s) => s.title && s.items.length) };
      if (textSub === "faq" && !d.sections.length) return toast("Deixe pelo menos um grupo com uma pergunta e resposta");
      const { error } = await st.sb.from("site_pages").upsert({ slug: textSub, data: d, updated_at: new Date().toISOString() });
      if (error) return fail(error);
      st.pages[textSub] = d; faqDraft = null; toast("Textos salvos. Já estão no site."); tabTexts();
    });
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
          <span>${esc(c.phone || "")}</span><span>${esc(c.instagram || "")}</span><span title="${esc([c.street, c.number, c.complement, c.district, c.cep].filter(Boolean).join(', '))}">${esc([c.city, c.state].filter(Boolean).join(' / '))}${c.cep ? `<br><small>${esc([c.street, c.number].filter(Boolean).join(', '))}</small>` : ''}</span>
          <small>${new Date(c.created_at).toLocaleDateString("pt-BR")}</small>
        </div>`).join("")}</div>`;
  }
})();

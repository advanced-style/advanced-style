/* RL DEV · Soluções tecnológicas — Site Advanced Style */
/* Páginas de Encomenda e Feedbacks */
document.addEventListener("as:ready", async () => {
  const { esc, IMG } = window.AS;
  const st = window.ASDB?.state;
  const page = document.body.dataset.page;

  /* ---------- Encomenda ---------- */
  if (page === "encomenda") {
    const form = document.getElementById("req-form");
    const msg = document.getElementById("req-msg");
    const item = new URLSearchParams(location.search).get("item");
    if (item) form.item.value = item;
    if (st?.profile) {
      form.name.value = st.profile.full_name || "";
      form.contact.value = st.profile.phone || st.user?.email || st.profile.instagram || "";
    }
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const row = {
        name: f.get("name").trim(), contact: f.get("contact").trim(), item: f.get("item").trim(),
        size: f.get("size").trim() || null, budget: f.get("budget").trim() || null, notes: f.get("notes").trim() || null,
        user_id: st?.user?.id || null
      };
      const btn = form.querySelector("button"); btn.disabled = true;
      msg.className = "form-msg"; msg.textContent = "Enviando…";
      if (st?.online) {
        const { error } = await st.sb.from("requests").insert(row);
        btn.disabled = false;
        if (error) { msg.className = "form-msg err"; msg.textContent = "Não foi possível enviar agora. Tente de novo ou fale pelo WhatsApp."; console.error(error); return; }
      } else btn.disabled = false;
      const wa = AS.waLink(`Olá! Acabei de pedir uma encomenda pelo site: ${row.item}${row.size ? " (tam. " + row.size + ")" : ""}.`);
      AS.done(".req-grid", { icon: "box", eyebrow: "Encomenda recebida", title: "Já estamos procurando",
        text: `Recebemos seu pedido de <b>${esc(row.item)}</b>${row.size ? ` (tam. ${esc(row.size)})` : ""}. A equipe vai responder em <b>${esc(row.contact)}</b> com valor, prazo e fotos.`,
        steps: ["Buscamos a peça com fornecedores nos EUA e no Japão.", "Você recebe a proposta, sem compromisso.", "Aprovou? A peça chega em média de 15 a 30 dias, com autenticidade garantida."],
        actions: [...(wa ? [{ label: "Avisar pelo WhatsApp", href: wa, cls: "btn-wa" }] : []), { label: "Ver peças à pronta entrega", href: "loja.html" },
          ...(st?.user ? [{ label: "Acompanhar na minha conta", href: "conta.html" }] : [])],
        foot: st?.user ? "" : `<a href="conta.html?modo=criar" style="text-decoration:underline">Crie uma conta</a> para acompanhar o andamento das suas encomendas.` });
    });
  }

  /* ---------- Feedbacks ---------- */
  if (page === "feedbacks") {
    const grid = document.getElementById("fb-grid");
    let list = [];
    if (st?.online) {
      const { data } = await st.sb.from("testimonials").select("*").eq("visible", true).order("sort_order").order("created_at", { ascending: false });
      list = data || [];
    }
    const sold = PRODUCTS.filter((p) => p.status === "vendido").length;
    const avg = list.length ? (list.reduce((s, t) => s + t.rating, 0) / list.length).toFixed(1).replace(".", ",") : null;
    document.getElementById("fb-stats").innerHTML = [
      avg ? [`${avg}★`, "Nota média dos clientes"] : null,
      list.length ? [list.length, list.length === 1 ? "Feedback publicado" : "Feedbacks publicados"] : null,
      sold ? [sold, sold === 1 ? "Peça vendida pelo site" : "Peças vendidas pelo site"] : null,
      ["Vila Madalena", "Loja física em São Paulo"]
    ].filter(Boolean).slice(0, 3).map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join("");
    grid.innerHTML = list.length ? list.map((t) => `
      <div class="fb">${t.photo ? `<img src="${esc(IMG(t.photo))}" alt="" loading="lazy">` : ""}
        <div class="fb-in"><div class="stars">${"★".repeat(t.rating)}${"☆".repeat(5 - t.rating)}</div>
          ${t.text ? `<p>“${esc(t.text)}”</p>` : ""}
          <b>${esc(t.name)}</b>${t.city ? `<small> · ${esc(t.city)}</small>` : ""}
          ${t.product ? `<br><small>Comprou: ${esc(t.product)}</small>` : ""}</div>
      </div>`).join("")
      : `<p class="empty" style="column-span:all">Em breve, fotos e mensagens dos nossos clientes por aqui.<br><br><a class="btn btn-outline" href="${STORE.instagram}" target="_blank" rel="noopener">Ver no Instagram</a></p>`;
  }
});

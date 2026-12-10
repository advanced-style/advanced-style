/* RL DEV · Soluções tecnológicas — Site Advanced Style */
/* Camada de dados: catálogo, promoções, sessão do usuário.
   Com o Supabase configurado (js/config.js) lê tudo do banco;
   sem ele, usa o catálogo local de js/products.js. */
(function () {
  const initialHash = location.hash; // o Supabase limpa o #token da URL ao entrar pelo link do e-mail
  const cfg = window.AS_CONFIG || {};
  const online = !!(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase);
  const sb = online ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;

  const LOCAL = PRODUCTS.slice();           // cópia do catálogo local (fallback)
  const DEFAULT_SETTINGS = { whatsapp: "", pix_discount: 0, installments: 10, early_access_hours: 24 };
  const state = { online, sb, user: null, profile: null, promotions: [], settings: { ...DEFAULT_SETTINGS }, pages: {}, error: null, initialHash };

  const fromRow = (r) => ({
    id: r.id, brand: r.brand, name: r.name, category: r.category,
    price: r.price == null ? null : Number(r.price),
    oldPrice: r.old_price == null ? null : Number(r.old_price),
    sizes: r.sizes || [], badge: r.badge || "", images: r.images || [],
    desc: r.description || "", ig: r.ig_url || "",
    status: r.status || "disponivel", visible: r.visible !== false, sortOrder: r.sort_order || 0,
    condition: r.condition || "", included: r.included || [], availability: r.availability || "pronta",
    leadTime: r.lead_time || "", measurements: r.measurements || null,
    releaseAt: r.release_at || null, priceFrom: !!r.price_from, earlyAccess: !!r.early_access, updatedAt: r.updated_at || r.created_at || null
  });

  const isActive = (pr, now = Date.now()) =>
    pr.active && (!pr.starts_at || Date.parse(pr.starts_at) <= now) && (!pr.ends_at || Date.parse(pr.ends_at) > now);

  // Aplica a maior promoção ativa a cada produto com preço
  function applyPromotions(list, promos) {
    const act = promos.filter((pr) => isActive(pr));
    return list.map((p) => {
      if (p.price == null) return p;
      const hits = act.filter((pr) => (pr.product_ids && pr.product_ids.length)
        ? pr.product_ids.includes(p.id)
        : (!pr.category || pr.category === p.category));
      if (!hits.length) return p;
      const best = hits.reduce((a, b) => (Number(b.percent) > Number(a.percent) ? b : a));
      return { ...p, basePrice: p.price, oldPrice: p.oldPrice || p.price,
        price: Math.round(p.price * (1 - Number(best.percent) / 100)), promo: best.title };
    });
  }

  function setCatalog(list) { PRODUCTS.length = 0; list.forEach((p) => PRODUCTS.push(p)); }

  async function loadProfile() {
    state.profile = null;
    if (!state.user) return;
    const { data } = await sb.from("profiles").select("*").eq("id", state.user.id).maybeSingle();
    state.profile = data;
  }

  async function init() {
    if (!online) { setCatalog(LOCAL.map((p) => ({ status: "disponivel", ...p }))); return; }
    try {
      const { data: { session } } = await sb.auth.getSession();
      state.user = session?.user || null;
      const [prods, promos] = await Promise.all([
        sb.from("products").select("*").order("sort_order").order("created_at", { ascending: false }),
        sb.from("promotions").select("*"),
        loadProfile(),
        sb.from("site_settings").select("*").eq("id", 1).maybeSingle().then((r) => {
          if (r.data) state.settings = { ...DEFAULT_SETTINGS, ...r.data, pix_discount: Number(r.data.pix_discount) || 0 };
        }),
        sb.from("site_pages").select("slug,data").then((r) => {
          (r.data || []).forEach((row) => { state.pages[row.slug] = row.data || {}; });
        })
      ]);
      if (prods.error) throw prods.error;
      state.promotions = promos.data || [];
      setCatalog(applyPromotions(prods.data.map(fromRow).filter((p) => p.visible), state.promotions));
    } catch (e) {
      console.error("Supabase:", e);
      state.error = e;
      setCatalog(LOCAL.map((p) => ({ status: "disponivel", ...p })));
    }
  }

  // Drops: antes do horário, só quem tem acesso antecipado (logado) pode pedir
  function dropState(p, now = Date.now()) {
    if (!p.releaseAt) return { upcoming: false, canBuy: true };
    const t = Date.parse(p.releaseAt);
    if (now >= t) return { upcoming: false, canBuy: true };
    const early = p.earlyAccess && state.user && now >= t - state.settings.early_access_hours * 36e5;
    return { upcoming: true, at: t, canBuy: !!early, early: !!early };
  }

  window.ASDB = {
    state, fromRow, applyPromotions, isActive, loadProfile, dropState, DEFAULT_SETTINGS,
    ready: init(),
    isAdmin: () => state.profile?.role === "dono",
    activePromos: () => state.promotions.filter((pr) => isActive(pr))
  };
})();

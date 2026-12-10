/* RL DEV · Soluções tecnológicas — Site Advanced Style */
/* Página "Minha conta": cadastro, login, perfil, lista e histórico */
(function () {
  const root = document.getElementById("account");
  const { esc, fmt, card, getList, updateCount } = window.AS;
  const st = ASDB.state;
  const page = location.href.split("#")[0].split("?")[0];
  const msg = (el, text, ok) => { el.textContent = text; el.className = "form-msg " + (ok ? "ok" : "err"); };

  const ERR = {
    "Invalid login credentials": "E-mail ou senha incorretos.",
    "Email not confirmed": "Confirme seu e-mail pelo link que enviamos antes de entrar.",
    "User already registered": "Este e-mail já tem cadastro. Use a opção Entrar.",
    "Password should be at least 6 characters.": "A senha precisa ter pelo menos 6 caracteres."
  };
  const tr = (e) => ERR[e?.message] || e?.message || "Algo deu errado. Tente novamente.";

  ASDB.ready.then(() => AS.listReady).then(() => {
    if (!st.online) {
      root.innerHTML = `<div class="panel"><h3>Cadastro em breve</h3><p class="muted">O cadastro de clientes estará disponível em breve. Enquanto isso, fale com a gente pelo Instagram.</p><br><a class="btn btn-red" href="${STORE.dm}" target="_blank" rel="noopener">Falar no Instagram</a></div>`;
      return;
    }
    st.sb.auth.onAuthStateChange((ev) => { if (ev === "PASSWORD_RECOVERY") renderNewPassword(); });
    if (location.hash.includes("type=recovery")) return; // aguarda o evento acima
    st.user ? renderAccount() : renderAuth();
  });

  /* ---------- Entrar / Criar conta ---------- */
  function renderAuth() {
    root.innerHTML = `
      <div class="auth-grid">
        <form class="panel form" id="f-login">
          <h3>Entrar</h3>
          <label>E-mail<input type="email" name="email" required autocomplete="email"></label>
          <label>Senha<input type="password" name="password" required autocomplete="current-password"></label>
          <button class="btn btn-solid">Entrar</button>
          <button type="button" class="link-btn" id="forgot">Esqueci minha senha</button>
          <p class="form-msg"></p>
        </form>
        <form class="panel form" id="f-signup">
          <h3>Criar conta</h3>
          <p class="muted small">Salve sua lista de peças, acompanhe suas consultas e receba novidades antes.</p>
          <label>Nome<input name="full_name" required autocomplete="name"></label>
          <label>E-mail<input type="email" name="email" required autocomplete="email"></label>
          <label>Senha (mín. 6 caracteres)<input type="password" name="password" minlength="6" required autocomplete="new-password"></label>
          <label class="check"><input type="checkbox" required> Concordo com o uso dos meus dados para atendimento da loja, conforme a LGPD.</label>
          <button class="btn btn-red">Criar conta</button>
          <p class="form-msg"></p>
        </form>
      </div>`;

    const login = document.getElementById("f-login");
    login.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(login), out = login.querySelector(".form-msg");
      const { error } = await st.sb.auth.signInWithPassword({ email: f.get("email"), password: f.get("password") });
      if (error) return msg(out, tr(error));
      location.reload();
    });

    document.getElementById("forgot").addEventListener("click", async () => {
      const email = login.email.value.trim(), out = login.querySelector(".form-msg");
      if (!email) return msg(out, "Digite seu e-mail acima e clique de novo em “Esqueci minha senha”.");
      const { error } = await st.sb.auth.resetPasswordForEmail(email, { redirectTo: page });
      error ? msg(out, tr(error)) : msg(out, "Enviamos um link para redefinir sua senha.", true);
    });

    const signup = document.getElementById("f-signup");
    signup.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(signup), out = signup.querySelector(".form-msg");
      const { data, error } = await st.sb.auth.signUp({
        email: f.get("email"), password: f.get("password"),
        options: { data: { full_name: f.get("full_name") }, emailRedirectTo: page }
      });
      if (error) return msg(out, tr(error));
      if (data.session) return location.reload();
      msg(out, "Conta criada! Enviamos um link de confirmação para o seu e-mail.", true);
      signup.reset();
    });
  }

  function renderNewPassword() {
    root.innerHTML = `<form class="panel form narrow" id="f-pass"><h3>Nova senha</h3>
      <label>Nova senha<input type="password" name="password" minlength="6" required autocomplete="new-password"></label>
      <button class="btn btn-solid">Salvar senha</button><p class="form-msg"></p></form>`;
    const f = document.getElementById("f-pass");
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const { error } = await st.sb.auth.updateUser({ password: f.password.value });
      if (error) return msg(f.querySelector(".form-msg"), tr(error));
      history.replaceState(null, "", page); location.reload();
    });
  }

  /* ---------- Área logada ---------- */
  async function renderAccount() {
    const p = st.profile || {};
    const ids = getList().map((i) => i.id);
    const mine = PRODUCTS.filter((x) => ids.includes(x.id));
    root.innerHTML = `
      <div class="acc-top">
        <p>Olá, <b>${esc(p.full_name || st.user.email)}</b></p>
        <div class="row-gap">
          ${ASDB.isAdmin() ? `<a class="btn btn-red" href="admin.html">Painel do dono</a>` : ""}
          <button class="btn btn-outline" id="logout">Sair</button>
        </div>
      </div>
      <div class="acc-grid">
        <form class="panel form" id="f-profile">
          <h3>Meus dados</h3>
          <label>Nome<input name="full_name" value="${esc(p.full_name || "")}" autocomplete="name"></label>
          <label>E-mail<input value="${esc(st.user.email)}" disabled></label>
          <label>WhatsApp<input name="phone" value="${esc(p.phone || "")}" autocomplete="tel" placeholder="(11) 90000-0000"></label>
          <label>Instagram<input name="instagram" value="${esc(p.instagram || "")}" placeholder="@seuperfil"></label>
          <label>Cidade<input name="city" value="${esc(p.city || "")}" autocomplete="address-level2"></label>
          <button class="btn btn-solid">Salvar</button><p class="form-msg"></p>
        </form>
        <div class="panel">
          <h3>Minhas consultas</h3>
          <div id="inq"><p class="muted small">Carregando…</p></div>
        </div>
      </div>
      <div class="sec-head" style="margin-top:48px"><h3>Minha lista</h3><a class="more" href="loja.html">Ver loja</a></div>
      <div class="grid">${mine.map(card).join("")}</div>
      ${mine.length ? "" : `<p class="empty">Sua lista está vazia. Toque no coração dos produtos para salvar.</p>`}`;
    updateCount();

    document.getElementById("logout").addEventListener("click", async () => {
      await st.sb.auth.signOut(); localStorage.removeItem("as_lista"); location.href = "index.html";
    });

    const fp = document.getElementById("f-profile");
    fp.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(fp));
      const { error } = await st.sb.from("profiles").update(f).eq("id", st.user.id);
      error ? msg(fp.querySelector(".form-msg"), tr(error)) : msg(fp.querySelector(".form-msg"), "Dados salvos.", true);
    });

    const { data } = await st.sb.from("inquiries").select("*").order("created_at", { ascending: false }).limit(20);
    const ST = { novo: "Enviada", respondido: "Respondida", vendido: "Concluída", cancelado: "Cancelada" };
    document.getElementById("inq").innerHTML = data?.length ? data.map((q) => `
      <div class="inq">
        <div class="inq-head"><span>${new Date(q.created_at).toLocaleDateString("pt-BR")}</span><span class="pill">${ST[q.status] || q.status}</span></div>
        <ul>${q.items.map((i) => `<li>${esc(i.brand || "")} — ${esc(i.name || i.id)}${i.size ? ` (tam. ${esc(i.size)})` : ""}${i.price != null ? ` · ${fmt(i.price)}` : ""}</li>`).join("")}</ul>
      </div>`).join("")
      : `<p class="muted small">Quando você enviar sua lista pelo Instagram, ela aparece aqui.</p>`;
  }
})();

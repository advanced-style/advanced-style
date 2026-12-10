/* RL DEV · Soluções tecnológicas — Site Advanced Style */
/* Página "Minha conta": cadastro, login, recuperação de senha, perfil com endereço, lista e histórico */
(function () {
  const root = document.getElementById("account");
  const { esc, fmt, card, getList, updateCount, done, maskPhone, maskCep, bindMask, digits, toast } = window.AS;
  const st = ASDB.state;
  const page = location.href.split("#")[0].split("?")[0];
  const msg = (el, text, ok) => { el.textContent = text; el.className = "form-msg " + (ok ? "ok" : "err"); };
  const busy = (btn, on, label) => { btn.disabled = on; if (label) { btn.dataset.l ??= btn.textContent; btn.textContent = on ? label : btn.dataset.l; } };

  const ERR = {
    "Invalid login credentials": "E-mail ou senha incorretos.",
    "Email not confirmed": "Seu e-mail ainda não foi confirmado. Abra o link que enviamos (veja também o spam).",
    "User already registered": "Este e-mail já tem cadastro. Use a opção Entrar.",
    "Password should be at least 6 characters.": "A senha precisa ter pelo menos 6 caracteres.",
    "New password should be different from the old password.": "A nova senha precisa ser diferente da anterior."
  };
  const tr = (e) => ERR[e?.message] || (/rate limit|security purposes/i.test(e?.message || "") ? "Muitas tentativas seguidas. Aguarde um minuto e tente de novo." : e?.message) || "Algo deu errado. Tente novamente.";
  const mailHost = (email) => {
    const d = (email.split("@")[1] || "").toLowerCase();
    if (/gmail|googlemail/.test(d)) return ["Abrir o Gmail", "https://mail.google.com/"];
    if (/hotmail|outlook|live|msn/.test(d)) return ["Abrir o Outlook", "https://outlook.live.com/mail/"];
    if (/yahoo/.test(d)) return ["Abrir o Yahoo Mail", "https://mail.yahoo.com/"];
    if (/icloud|me\.com|mac\.com/.test(d)) return ["Abrir o iCloud Mail", "https://www.icloud.com/mail"];
    return null;
  };

  ASDB.ready.then(() => AS.listReady).then(() => {
    if (!st.online) {
      root.innerHTML = `<div class="panel"><h3>Cadastro em breve</h3><p class="muted">O cadastro de clientes estará disponível em breve. Enquanto isso, fale com a gente pelo Instagram.</p><br><a class="btn btn-red" href="${STORE.dm}" target="_blank" rel="noopener">Falar no Instagram</a></div>`;
      return;
    }
    st.sb.auth.onAuthStateChange((ev) => { if (ev === "PASSWORD_RECOVERY") renderNewPassword(); });
    if (st.initialHash.includes("type=recovery")) return; // aguarda o evento acima
    // Chegou pelo link de confirmação do e-mail
    if (st.user && /type=signup|type=email|type=magiclink/.test(st.initialHash)) {
      history.replaceState(null, "", page);
      return done(root, { icon: "check", eyebrow: "Conta confirmada", title: `Tudo certo${st.profile?.full_name ? ", " + esc(st.profile.full_name.split(" ")[0]) : ""}!`,
        text: "Seu e-mail foi confirmado e você já está conectado. Agora sua lista de peças e suas consultas ficam salvas na sua conta.",
        steps: ["Complete seu endereço em <b>Meus dados</b> para agilizar o envio.", "Toque no ♡ das peças para montar sua lista.", "Envie a lista pelo WhatsApp ou Instagram e acompanhe aqui."],
        actions: [{ label: "Completar meus dados", onClick: renderAccount }, { label: "Ver novidades", href: "loja.html" }] });
    }
    st.user ? renderAccount() : renderAuth(new URLSearchParams(location.search).get("modo"));
  });

  /* ---------- Entrar / Criar conta ---------- */
  function renderAuth(mode) {
    root.innerHTML = `
      <div class="auth-grid">
        <form class="panel form" id="f-login" novalidate>
          <h3>Já sou cliente</h3>
          <label>E-mail<input type="email" name="email" required autocomplete="email"></label>
          <label>Senha<input type="password" name="password" required autocomplete="current-password"></label>
          <button class="btn btn-solid">Entrar</button>
          <button type="button" class="link-btn" id="forgot">Esqueci minha senha</button>
          <p class="form-msg" role="alert"></p>
        </form>
        <form class="panel form" id="f-signup">
          <h3>Criar conta</h3>
          <p class="muted small">Salve sua lista de peças, acompanhe suas consultas e tenha acesso antecipado aos drops.</p>
          <label>Nome completo<input name="full_name" required minlength="3" autocomplete="name"></label>
          <label>E-mail<input type="email" name="email" required autocomplete="email"></label>
          <label>WhatsApp <span class="field-hint">· usamos para confirmar pedidos e avisar sobre drops</span><input name="phone" required inputmode="tel" autocomplete="tel" placeholder="(11) 90000-0000"></label>
          <label>Senha <span class="field-hint">· mínimo 6 caracteres</span><input type="password" name="password" minlength="6" required autocomplete="new-password"></label>
          <label class="check"><input type="checkbox" required> Concordo com o uso dos meus dados para atendimento da loja, conforme a LGPD.</label>
          <button class="btn btn-red">Criar conta</button>
          <p class="form-msg" role="alert"></p>
        </form>
      </div>`;
    const login = document.getElementById("f-login"), signup = document.getElementById("f-signup");
    bindMask(signup.phone, maskPhone);
    if (mode === "criar") signup.full_name.focus();

    login.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(login), out = login.querySelector(".form-msg"), btn = login.querySelector(".btn");
      if (!f.get("email") || !f.get("password")) return msg(out, "Preencha e-mail e senha.");
      busy(btn, true, "Entrando…");
      const { error } = await st.sb.auth.signInWithPassword({ email: f.get("email").trim(), password: f.get("password") });
      if (error) { busy(btn, false); return msg(out, tr(error)); }
      location.reload();
    });

    document.getElementById("forgot").addEventListener("click", () => renderForgot(login.email.value.trim()));

    signup.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(signup), out = signup.querySelector(".form-msg"), btn = signup.querySelector(".btn");
      const phone = digits(f.get("phone"));
      if (phone.length < 10) { signup.phone.classList.add("inp-err"); signup.phone.focus(); return msg(out, "Digite um WhatsApp válido, com DDD."); }
      signup.phone.classList.remove("inp-err");
      const email = f.get("email").trim();
      busy(btn, true, "Criando conta…");
      const { data, error } = await st.sb.auth.signUp({
        email, password: f.get("password"),
        options: { data: { full_name: f.get("full_name").trim(), phone: maskPhone(phone) }, emailRedirectTo: page }
      });
      busy(btn, false);
      if (error) return msg(out, tr(error));
      if (data.session) return location.reload();
      // Supabase não avisa quando o e-mail já existe (por segurança): identities vem vazio nesse caso
      if (data.user && Array.isArray(data.user.identities) && !data.user.identities.length) return msg(out, ERR["User already registered"]);
      checkEmailScreen(email, "signup");
    });
  }

  // Tela "confira seu e-mail" (cadastro e recuperação de senha)
  function checkEmailScreen(email, kind) {
    const host = mailHost(email);
    const signup = kind === "signup";
    done(root, {
      icon: "mail", eyebrow: signup ? "Falta só um passo" : "Recuperar senha",
      title: "Confira seu e-mail",
      text: `Enviamos um link para <b>${esc(email)}</b>. ${signup ? "Abra o e-mail e toque em <b>Confirmar e-mail</b> para ativar sua conta." : "Abra o e-mail e toque no link para criar uma nova senha."}`,
      steps: ["O e-mail chega em até 2 minutos.", "Não achou? Veja as pastas <b>Spam</b>, <b>Lixo eletrônico</b> ou <b>Promoções</b>.", signup ? "Depois de confirmar, você volta para cá já conectado." : "O link vale por 1 hora."],
      actions: [...(host ? [{ label: host[0], href: host[1], cls: "btn-solid" }] : []),
        { label: signup ? "Já confirmei, entrar" : "Voltar para o login", onClick: () => renderAuth() }],
      foot: `Não recebeu? <button type="button" id="resend">Enviar de novo</button> · E-mail errado? <button type="button" id="redo">Corrigir</button>`
    });
    document.getElementById("redo").onclick = () => (signup ? renderAuth("criar") : renderForgot(email));
    const rs = document.getElementById("resend");
    rs.onclick = async () => {
      rs.disabled = true; rs.textContent = "enviando…";
      const { error } = signup
        ? await st.sb.auth.resend({ type: "signup", email, options: { emailRedirectTo: page } })
        : await st.sb.auth.resetPasswordForEmail(email, { redirectTo: page });
      rs.textContent = error ? "tente em 1 minuto" : "enviado ✓";
      setTimeout(() => { rs.disabled = false; rs.textContent = "Enviar de novo"; }, 60000);
    };
  }

  function renderForgot(email = "") {
    root.innerHTML = `<form class="panel form narrow" id="f-forgot">
        <h3>Esqueci minha senha</h3>
        <p class="muted small">Digite o e-mail da sua conta. Vamos enviar um link para você criar uma nova senha.</p>
        <label>E-mail<input type="email" name="email" required autocomplete="email" value="${esc(email)}"></label>
        <button class="btn btn-solid">Enviar link</button>
        <button type="button" class="link-btn" id="back">← Voltar para o login</button>
        <p class="form-msg" role="alert"></p></form>`;
    const f = document.getElementById("f-forgot");
    f.email.focus();
    document.getElementById("back").onclick = () => renderAuth();
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const em = f.email.value.trim(), btn = f.querySelector(".btn");
      busy(btn, true, "Enviando…");
      const { error } = await st.sb.auth.resetPasswordForEmail(em, { redirectTo: page });
      busy(btn, false);
      if (error) return msg(f.querySelector(".form-msg"), tr(error));
      checkEmailScreen(em, "recovery");
    });
  }

  function renderNewPassword() {
    root.innerHTML = `<form class="panel form narrow" id="f-pass"><h3>Criar nova senha</h3>
      <label>Nova senha <span class="field-hint">· mínimo 6 caracteres</span><input type="password" name="password" minlength="6" required autocomplete="new-password"></label>
      <label>Repita a nova senha<input type="password" name="password2" minlength="6" required autocomplete="new-password"></label>
      <button class="btn btn-solid">Salvar nova senha</button><p class="form-msg" role="alert"></p></form>`;
    const f = document.getElementById("f-pass");
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (f.password.value !== f.password2.value) return msg(f.querySelector(".form-msg"), "As duas senhas não são iguais.");
      const btn = f.querySelector(".btn"); busy(btn, true, "Salvando…");
      const { error } = await st.sb.auth.updateUser({ password: f.password.value });
      busy(btn, false);
      if (error) return msg(f.querySelector(".form-msg"), tr(error));
      history.replaceState(null, "", page);
      done(root, { icon: "check", eyebrow: "Senha alterada", title: "Nova senha salva", text: "Pronto! Você já está conectado com a nova senha.",
        actions: [{ label: "Ir para minha conta", onClick: () => location.reload() }, { label: "Ver novidades", href: "loja.html" }] });
    });
  }

  /* ---------- Área logada ---------- */
  async function renderAccount() {
    const p = st.profile || {};
    const ids = getList().map((i) => i.id);
    const mine = PRODUCTS.filter((x) => ids.includes(x.id));
    const missing = !p.phone || !p.cep || !p.number;
    root.innerHTML = `
      <div class="acc-top">
        <p>Olá, <b>${esc(p.full_name || st.user.email)}</b></p>
        <div class="row-gap">
          ${ASDB.isAdmin() ? `<a class="btn btn-red" href="admin.html">Painel do dono</a>` : ""}
          <button class="btn btn-outline" id="logout">Sair</button>
        </div>
      </div>
      ${missing ? `<div class="avail enc" style="margin:0 0 24px">Complete seu cadastro com <b>WhatsApp e endereço</b> para agilizar a confirmação e o envio das suas peças.</div>` : ""}
      <div class="acc-grid">
        <form class="panel form" id="f-profile">
          <h3>Meus dados</h3>
          <label>Nome completo<input name="full_name" value="${esc(p.full_name || "")}" autocomplete="name" required></label>
          <label>E-mail<input value="${esc(st.user.email)}" disabled></label>
          <div class="two">
            <label>WhatsApp<input name="phone" value="${esc(p.phone || "")}" inputmode="tel" autocomplete="tel" placeholder="(11) 90000-0000" required></label>
            <label>Instagram<input name="instagram" value="${esc(p.instagram || "")}" placeholder="@seuperfil"></label>
          </div>
          <h3 style="margin:14px 0 0">Endereço de entrega</h3>
          <div class="addr">
            <div class="full"><div class="cep-row">
              <label>CEP<input name="cep" value="${esc(p.cep || "")}" inputmode="numeric" autocomplete="postal-code" placeholder="00000-000"></label>
            </div><p class="cep-st" id="cep-st">Digite o CEP e o endereço é preenchido automaticamente. <a href="https://buscacepinter.correios.com.br/app/endereco/index.php" target="_blank" rel="noopener">Não sei meu CEP</a></p></div>
            <label class="full">Rua / Avenida<input name="street" value="${esc(p.street || "")}" autocomplete="address-line1"></label>
            <label>Número<input name="number" value="${esc(p.number || "")}" inputmode="numeric" placeholder="Ex.: 120 ou S/N"></label>
            <label>Complemento<input name="complement" value="${esc(p.complement || "")}" autocomplete="address-line2" placeholder="Apto, bloco… (opcional)"></label>
            <label class="full">Bairro<input name="district" value="${esc(p.district || "")}"></label>
            <label>Cidade<input name="city" value="${esc(p.city || "")}" autocomplete="address-level2"></label>
            <label>Estado (UF)<input name="state" value="${esc(p.state || "")}" maxlength="2" autocomplete="address-level1" style="text-transform:uppercase"></label>
          </div>
          <button class="btn btn-solid">Salvar meus dados</button><p class="form-msg" role="alert"></p>
        </form>
        <div class="panel">
          <h3>Minhas consultas</h3>
          <div id="inq"><p class="muted small">Carregando…</p></div>
          <h3 style="margin-top:28px">Minhas encomendas</h3>
          <div id="reqs"><p class="muted small">Carregando…</p></div>
        </div>
      </div>
      <div class="sec-head" style="margin-top:48px"><h3>Minha lista</h3><a class="more" href="loja.html">Ver loja</a></div>
      <div class="grid">${mine.map(card).join("")}</div>
      ${mine.length ? "" : `<p class="empty">Sua lista está vazia. Toque no ♡ das peças para salvar aqui.<br><br><a class="btn btn-outline" href="loja.html">Ver peças</a></p>`}`;
    updateCount();

    document.getElementById("logout").addEventListener("click", async () => {
      await st.sb.auth.signOut(); localStorage.removeItem("as_lista"); location.href = "index.html";
    });

    const fp = document.getElementById("f-profile");
    bindMask(fp.phone, maskPhone);
    bindMask(fp.cep, maskCep);
    const cst = document.getElementById("cep-st");
    let lastCep = digits(p.cep);
    const lookup = async () => {
      const cep = digits(fp.cep.value);
      if (cep.length !== 8 || cep === lastCep) return;
      lastCep = cep;
      cst.className = "cep-st"; cst.textContent = "Buscando endereço…";
      try {
        const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`).then((x) => x.json());
        if (r.erro) throw new Error("nf");
        fp.street.value = r.logradouro || ""; fp.district.value = r.bairro || "";
        fp.city.value = r.localidade || ""; fp.state.value = r.uf || "";
        if (!fp.complement.value && r.complemento) fp.complement.placeholder = r.complemento;
        cst.textContent = r.logradouro ? "Endereço encontrado ✓ Agora informe o número." : "CEP encontrado ✓ Complete a rua e o número.";
        (r.logradouro ? fp.number : fp.street).focus();
      } catch (err) {
        cst.className = "cep-st err";
        cst.textContent = err.message === "nf" ? "CEP não encontrado. Confira os números ou preencha o endereço manualmente." : "Não foi possível buscar o CEP agora. Preencha o endereço manualmente.";
      }
    };
    fp.cep.addEventListener("input", lookup);
    fp.cep.addEventListener("blur", lookup);

    fp.addEventListener("submit", async (e) => {
      e.preventDefault();
      const out = fp.querySelector(".form-msg");
      const f = Object.fromEntries(new FormData(fp));
      Object.keys(f).forEach((k) => (f[k] = f[k].trim()));
      f.state = f.state.toUpperCase();
      if (digits(f.phone).length < 10) { fp.phone.classList.add("inp-err"); fp.phone.focus(); return msg(out, "Digite um WhatsApp válido, com DDD."); }
      if (f.cep && digits(f.cep).length !== 8) { fp.cep.classList.add("inp-err"); fp.cep.focus(); return msg(out, "O CEP precisa ter 8 números."); }
      fp.querySelectorAll(".inp-err").forEach((x) => x.classList.remove("inp-err"));
      const btn = fp.querySelector(".btn"); busy(btn, true, "Salvando…");
      const { error } = await st.sb.from("profiles").update(f).eq("id", st.user.id);
      busy(btn, false);
      if (error) return msg(out, tr(error));
      Object.assign(st.profile || (st.profile = {}), f);
      msg(out, "Dados salvos ✓", true); toast("Seus dados foram salvos");
    });

    const [{ data }, { data: reqs }] = await Promise.all([
      st.sb.from("inquiries").select("*").order("created_at", { ascending: false }).limit(20),
      st.sb.from("requests").select("*").order("created_at", { ascending: false }).limit(20)
    ]);
    const ST = { novo: "Enviada", respondido: "Respondida", vendido: "Concluída", cancelado: "Cancelada" };
    document.getElementById("inq").innerHTML = data?.length ? data.map((q) => `
      <div class="inq">
        <div class="inq-head"><span>${new Date(q.created_at).toLocaleDateString("pt-BR")} · ${q.channel === "whatsapp" ? "WhatsApp" : "Instagram"}</span><span class="pill">${ST[q.status] || q.status}</span></div>
        <ul>${q.items.map((i) => `<li>${esc(i.brand || "")} — ${esc(i.name || i.id)}${i.size ? ` (tam. ${esc(i.size)})` : ""}${i.price != null ? ` · ${fmt(i.price)}` : ""}</li>`).join("")}</ul>
      </div>`).join("")
      : `<p class="muted small">Quando você enviar sua lista pelo WhatsApp ou Instagram, ela aparece aqui com o andamento.</p>`;
    const RS = { novo: "Recebida", buscando: "Buscando", encontrado: "Encontrada!", concluido: "Concluída", cancelado: "Cancelada" };
    document.getElementById("reqs").innerHTML = reqs?.length ? reqs.map((r) => `
      <div class="inq"><div class="inq-head"><span>${new Date(r.created_at).toLocaleDateString("pt-BR")}</span><span class="pill ${r.status === "encontrado" ? "on" : ""}">${RS[r.status] || r.status}</span></div>
        <ul><li>${esc(r.item)}${r.size ? ` (tam. ${esc(r.size)})` : ""}</li></ul></div>`).join("")
      : `<p class="muted small">Procurando uma peça que não está no site? <a href="encomenda.html" style="text-decoration:underline">Peça uma encomenda</a>.</p>`;
  }
})();

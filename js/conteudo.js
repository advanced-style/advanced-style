/* ============================================================
   ADVANCED STYLE — Textos editáveis pelo dono (window.ASCONTENT)
   Os textos padrão ficam aqui. O que o dono salva no painel (aba "Textos")
   fica na tabela site_pages e substitui o padrão, campo a campo.
   Formatação aceita nos textos: linha em branco = novo parágrafo,
   **negrito** e [texto do link](endereço).
   Desenvolvido por RL DEV · Soluções tecnológicas
   ============================================================ */
(function () {
  const DEFAULTS = {
    loja: {
      announce: [
        "Importados direto dos EUA para o Brasil",
        "Loja física na Vila Madalena · SP",
        "Peças exclusivas e limitadas 1/1",
        "Autenticidade garantida"
      ],
      city: "Vila Madalena · São Paulo",
      store_title: "Vila Madalena\nSão Paulo",
      store_text: "Venha ver de perto as peças exclusivas das maiores marcas de streetwear e grifes do mundo. Chame no Instagram para combinar sua visita.",
      store_btn: "Agendar visita",
      address: "",
      hours: "",
      shipping: "Enviamos para todo o Brasil com rastreio. Também é possível retirar ou conhecer a peça na nossa loja física na Vila Madalena, em São Paulo.",
      payment: "Combine a forma de pagamento diretamente com a nossa equipe pelo WhatsApp ou Instagram."
    },
    faq: {
      intro: "Tudo o que você precisa saber antes de garantir sua peça.",
      sections: [
        { title: "Compra e pagamento", items: [
          { q: "Como eu compro uma peça?", a: "Toque em **Comprar pelo WhatsApp** na página do produto ou salve as peças na sua lista (♡) e envie a lista pelo WhatsApp ou Instagram. A equipe confirma disponibilidade, tamanho e valor, e combina com você o pagamento e a entrega." },
          { q: "Por que algumas peças estão “Sob consulta”?", a: "São peças exclusivas ou de estoque muito limitado, cujo valor varia com o tamanho, a condição ou a cotação do dólar. Pergunte pelo WhatsApp ou Instagram que respondemos rápido." },
          { q: "Quais formas de pagamento vocês aceitam?", a: "As formas de pagamento disponíveis, como Pix e cartão parcelado, aparecem na página de cada produto e são confirmadas pela equipe no atendimento." },
          { q: "Preciso criar uma conta para comprar?", a: "Não. Mas com uma conta sua lista e suas consultas ficam salvas, você acompanha suas encomendas e tem acesso antecipado aos drops." }
        ] },
        { title: "Envio e retirada", items: [
          { q: "Vocês enviam para todo o Brasil?", a: "Sim. Enviamos para todo o Brasil com código de rastreio. O valor e o prazo do frete são informados no atendimento, conforme o seu CEP." },
          { q: "Posso retirar ou ver a peça pessoalmente?", a: "Sim. Nossa loja física fica na Vila Madalena, em São Paulo. Combine o horário pelo WhatsApp ou Instagram." },
          { q: "O que é “Pronta entrega” e “Sob encomenda”?", a: "**Pronta entrega**: a peça já está com a gente e sai logo após a confirmação. **Sob encomenda**: buscamos a peça nos EUA ou no Japão; o prazo aparece na página do produto." }
        ] },
        { title: "Autenticidade e condição", items: [
          { q: "As peças são originais?", a: "Sim, 100%. Cada peça é conferida antes da venda (etiquetas, códigos, materiais e embalagem). [Veja como verificamos](autenticidade.html)." },
          { q: "O que significa “DS”, “Como novo”, “Excelente”…?", a: "É a escala de condição da peça, informada em cada produto. A explicação completa está na página [Autenticidade](autenticidade.html)." },
          { q: "Posso pedir mais fotos ou vídeos da peça?", a: "Claro. Peça pelo WhatsApp ou Instagram que enviamos fotos e vídeos de qualquer detalhe." }
        ] },
        { title: "Encomendas, drops e tamanhos", items: [
          { q: "Não achei a peça que eu quero. E agora?", a: "Faça um pedido na página [Encomendas](encomenda.html). Buscamos com fornecedores nos EUA e no Japão e enviamos valor, prazo e fotos, sem compromisso." },
          { q: "Como funcionam os drops e o acesso antecipado?", a: "Peças de drop mostram uma contagem regressiva. Quando a peça tem acesso antecipado, clientes com conta podem pedir antes da abertura geral." },
          { q: "Como sei meu tamanho?", a: "Toque em **Guia de tamanhos** na página do produto. As tabelas seguem as medidas oficiais das marcas (como Nike e adidas) ou as medidas da própria peça." },
          { q: "Uma peça que eu queria foi vendida. Posso ser avisado?", a: "Sim. Toque em **Me avise quando chegar** na página da peça e avisamos você se chegar outra igual ou parecida." }
        ] },
        { title: "Trocas e devoluções", items: [
          { q: "Posso desistir da compra?", a: "Sim. Em compras feitas à distância, você pode desistir em até 7 dias após o recebimento, conforme o Código de Defesa do Consumidor. Veja as condições em [Trocas e devoluções](politicas.html#trocas)." }
        ] }
      ]
    },
    politicas: {
      updated: "dezembro de 2026",
      privacidade: "A Advanced Style respeita a sua privacidade e trata seus dados pessoais de acordo com a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018).\n\n**Quais dados coletamos.** Quando você cria uma conta ou usa os formulários do site, podemos coletar: nome, e-mail, WhatsApp, Instagram, endereço de entrega, as peças que você salvou ou consultou e os pedidos de encomenda e de aviso que você enviou.\n\n**Para que usamos.** Para responder suas consultas e encomendas, combinar pagamento e entrega, avisar sobre peças que você pediu e, se você entrar na Lista VIP, enviar novidades e drops. Não vendemos seus dados.\n\n**Com quem compartilhamos.** Os dados ficam guardados em um serviço de banco de dados na nuvem (Supabase), com acesso restrito à equipe da loja. Ao digitar o CEP, o número do CEP é consultado no serviço público ViaCEP para preencher o endereço. Quando você escolhe falar pelo WhatsApp ou Instagram, a conversa segue as regras dessas plataformas.\n\n**Seus direitos.** Você pode, a qualquer momento, pedir para ver, corrigir ou apagar seus dados, ou sair da Lista VIP. Boa parte disso você mesmo faz em [Minha conta](conta.html); para o resto, fale com a gente pelo WhatsApp ou Instagram.\n\n**Cookies.** O site guarda no seu navegador apenas o necessário para funcionar, como a sua lista de peças e o login. Não usamos cookies de publicidade.",
      trocas: "**Direito de arrependimento.** Em compras feitas à distância (site, WhatsApp ou Instagram), você pode desistir em até **7 dias corridos após o recebimento**, conforme o artigo 49 do Código de Defesa do Consumidor. A peça deve voltar nas mesmas condições em que foi enviada, com etiquetas e acessórios. O valor pago é devolvido integralmente.\n\n**Peça com defeito ou diferente do anunciado.** Se a peça chegar com defeito não informado ou diferente do anúncio, fale com a gente em até 7 dias após o recebimento. Resolvemos com troca, abatimento ou devolução do valor.\n\n**Autenticidade.** Se uma peça comprada com a gente for reprovada por uma verificação de autenticidade reconhecida, devolvemos 100% do valor pago.\n\n**Compras na loja física.** Como você vê e prova a peça antes de comprar, trocas por tamanho ou preferência dependem de disponibilidade e são combinadas no atendimento.\n\n**Como pedir.** Fale com a equipe pelo WhatsApp ou Instagram informando o nome e o contato usados na compra."
    },
    autenticidade: {
      intro: "Cada peça da Advanced Style é original. Veja como a gente confere antes de vender.",
      steps: [
        { title: "Origem", text: "Compramos direto em lojas e revendedores oficiais nos EUA e no Japão, com nota de compra guardada." },
        { title: "Etiquetas e códigos", text: "Conferimos etiqueta interna, código de estilo (SKU), número de série e se batem com a caixa e com o modelo." },
        { title: "Materiais e acabamento", text: "Costuras, couro, camurça, tecido, cheiro de cola, bordados e estampas comparados com pares de referência." },
        { title: "Caixa e acessórios", text: "Caixa, papel, cadarços extras e tags conferidos. Tudo o que acompanha a peça aparece na página do produto." }
      ],
      fotos: "As fotos do site são das peças que estão na loja. Se quiser ver algum detalhe (etiqueta, sola, costura, caixa), peça pelo WhatsApp ou Instagram que enviamos fotos e vídeos na hora. Você também pode conhecer a peça pessoalmente na nossa loja física na Vila Madalena, em São Paulo.",
      garantia: "Se uma peça comprada com a gente for reprovada por uma verificação de autenticidade reconhecida, devolvemos 100% do valor pago. Essa é a nossa garantia.",
      conditions: {}
    }
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));
  // Junta o que o dono salvou (state.pages) com o padrão, campo a campo
  function get(slug) {
    const saved = (window.ASDB && ASDB.state.pages && ASDB.state.pages[slug]) || {};
    const out = clone(DEFAULTS[slug] || {});
    for (const [k, v] of Object.entries(saved)) {
      if (v === null || v === undefined) continue;
      if (Array.isArray(v) && !v.length && k !== "announce") continue;
      if (typeof v === "string" && !v.trim() && !["address", "hours"].includes(k)) continue;
      out[k] = v;
    }
    return out;
  }

  const escHTML = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => /^(https?:\/\/|mailto:|tel:|#|[\w-]+\.html)/i.test(u) ? u : "";
  // Converte o texto simples do painel em HTML seguro
  function inline(text) {
    return escHTML(text)
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => {
        const url = safeUrl(u.replace(/&amp;/g, "&"));
        if (!url) return t;
        const ext = /^https?:/i.test(url);
        return `<a href="${escHTML(url)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`;
      })
      .replace(/\n/g, "<br>");
  }
  function rich(text) {
    return String(text || "").trim().split(/\n\s*\n/).filter((p) => p.trim()).map((p) => `<p>${inline(p.trim())}</p>`).join("");
  }

  window.ASCONTENT = { DEFAULTS, get, rich, inline };
})();

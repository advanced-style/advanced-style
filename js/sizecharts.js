/* RL DEV · Soluções tecnológicas — Site Advanced Style */
/* TABELAS DE MEDIDAS OFICIAIS DAS MARCAS
   Copiadas das tabelas publicadas pelas próprias marcas (consulta em 10/12/2026):
   - Nike / Jordan: https://static.nike.com.br/web/prd/tabela-de-medidas.html
     (é a mesma tabela que a Nike Brasil abre em "Tabela de medidas" nas páginas de produto)
   - adidas: https://www.adidas.com/us/help/size_charts
   O site escolhe a tabela automaticamente pela marca e categoria do produto.
   No painel, o dono pode editar a tabela de cada peça (ex.: medidas reais da peça). */
(function () {
  const NIKE = { name: "Nike Brasil", url: "https://static.nike.com.br/web/prd/tabela-de-medidas.html" };
  const ADIDAS = { name: "adidas", url: "https://www.adidas.com/us/help/size_charts" };

  const CHARTS = {
    "nike-calcados-masc": {
      title: "Tênis adulto masculino (Nike / Jordan)", source: NIKE, kind: "calcado",
      columns: ["BR", "US", "Comprimento do pé (cm)"],
      rows: [["34","3.5","21,6"],["34.5","4","22,0"],["35","4.5","22,4"],["35.5","5","22,9"],["36","5.5","23,3"],["37","6","23,7"],["37.5","6.5","24,1"],["38","7","24,5"],["39","7.5","25,0"],["39.5","8","25,4"],["40","8.5","25,8"],["40.5","9","26,2"],["41","9.5","26,7"],["42","10","27,1"],["42.5","10.5","27,5"],["43","11","27,9"],["43.5","11.5","28,3"],["44","12","28,8"],["45","12.5","29,2"],["46","13","29,6"]]
    },
    "nike-calcados-fem": {
      title: "Tênis adulto feminino (Nike / Jordan)", source: NIKE, kind: "calcado",
      columns: ["BR", "US", "Comprimento do pé (cm)"],
      rows: [["33.5","5","22,0"],["34","5.5","22,4"],["35","6","22,9"],["35.5","6.5","23,3"],["36","7","23,7"],["37","7.5","24,1"],["37.5","8","24,5"],["38","8.5","25,0"],["39","9","25,4"],["39.5","9.5","25,8"],["40","10","26,2"],["41","10.5","26,7"],["41.5","11","27,1"],["42","11.5","27,5"],["43","12","27,9"]]
    },
    "nike-camisetas-masc": {
      title: "Camisetas, moletons e jaquetas masculinos (Nike / Jordan)", source: NIKE, kind: "roupa",
      columns: ["BR", "US", "Peito (cm)", "Cintura (cm)", "Quadril (cm)"],
      rows: [["PP","XS","80 - 88","65 - 73","80 - 88"],["P","S","88 - 96","73 - 81","88 - 96"],["M","M","96 - 104","81 - 89","96 - 104"],["G","L","104 - 112","89 - 97","104 - 112"],["GG","XL","112 - 124","97 - 109","112 - 120"],["GGG","2XL","124 - 136","109 - 121","120 - 128"],["GGGG","3XL","136 - 148","121 - 133","128 - 136"]]
    },
    "nike-calcas-masc": {
      title: "Calças e shorts masculinos (Nike / Jordan)", source: NIKE, kind: "roupa",
      columns: ["BR", "US", "Cintura (cm)", "Quadril (cm)"],
      rows: [["PP","XS","65 - 73","80 - 88"],["P","S","73 - 81","88 - 96"],["M","M","81 - 89","96 - 104"],["G","L","89 - 97","104 - 112"],["GG","XL","97 - 109","112 - 120"],["GGG","XXL","109 - 121","120 - 128"],["GGGG","3XL","121 - 133","128 - 136"]]
    },
    "nike-bones": {
      title: "Bonés (Nike / Jordan)", source: NIKE, kind: "bone",
      columns: ["Circunferência da cabeça (cm)", "Tamanho"],
      rows: [["52 - 54","P/M"],["55 - 57","P/M ou M/G"],["58 - 60","M/G ou G/GG"],["61 - 63","G/GG"]]
    },
    "adidas-calcados": {
      title: "Tênis adulto (adidas / Yeezy)", source: ADIDAS, kind: "calcado",
      columns: ["US masc.", "US fem.", "UK", "EU", "Comprimento do pé (cm)"],
      rows: [["4","5","3.5","36","22,1"],["4.5","5.5","4","36 2/3","22,5"],["5","6","4.5","37 1/3","22,9"],["5.5","6.5","5","38","23,3"],["6","7","5.5","38 2/3","23,8"],["6.5","7.5","6","39 1/3","24,2"],["7","8","6.5","40","24,6"],["7.5","8.5","7","40 2/3","25,0"],["8","9","7.5","41 1/3","25,5"],["8.5","9.5","8","42","25,9"],["9","10","8.5","42 2/3","26,3"],["9.5","10.5","9","43 1/3","26,7"],["10","11","9.5","44","27,1"],["10.5","11.5","10","44 2/3","27,6"],["11","12","10.5","45 1/3","28,0"],["11.5","12.5","11","46","28,4"],["12","13","11.5","46 2/3","28,8"],["12.5","13.5","12","47 1/3","29,3"],["13","14","12.5","48","29,7"]]
    },
    "adidas-camisetas": {
      title: "Camisetas e moletons (adidas)", source: ADIDAS, kind: "roupa",
      columns: ["Tamanho", "Peito (cm)", "Cintura (cm)", "Quadril (cm)"],
      rows: [["XS / PP","83 - 86","71 - 74","82 - 85"],["S / P","87 - 92","75 - 80","86 - 91"],["M","93 - 100","81 - 88","92 - 99"],["L / G","101 - 108","89 - 96","100 - 107"],["XL / GG","109 - 118","97 - 106","108 - 116"],["2XL / XGG","119 - 130","107 - 119","117 - 125"],["3XL","131 - 142","120 - 132","126 - 135"]]
    },
    "adidas-calcas": {
      title: "Calças e shorts (adidas)", source: ADIDAS, kind: "roupa",
      columns: ["Tamanho", "Cintura (cm)", "Quadril (cm)", "Entrepernas (cm)"],
      rows: [["XS / PP","71 - 74","82 - 85","81"],["S / P","75 - 80","86 - 91","81,5"],["M","81 - 88","92 - 99","82"],["L / G","89 - 96","100 - 107","82,5"],["XL / GG","97 - 106","108 - 116","83"],["2XL / XGG","107 - 119","117 - 125","82,5"],["3XL","120 - 132","126 - 135","82"]]
    },
    // Modelos para marcas sem tabela oficial cadastrada: o dono preenche com as medidas da peça.
    "peca-roupa": {
      title: "Medidas da peça", source: null, kind: "roupa", template: true,
      columns: ["Tamanho", "Largura do peito (cm)", "Comprimento (cm)", "Manga (cm)"], rows: []
    },
    "peca-calcado": {
      title: "Numeração do tênis", source: null, kind: "calcado", template: true,
      columns: ["Numeração na etiqueta", "BR (aprox.)", "Comprimento da palmilha (cm)"], rows: []
    },
    "peca-bone": {
      title: "Medidas do boné", source: null, kind: "bone", template: true,
      columns: ["Tamanho", "Circunferência (cm)", "Ajuste"], rows: []
    }
  };

  const HOWTO = {
    calcado: "Meça o pé do calcanhar à ponta do dedão, em pé, no fim do dia. Use o pé maior. Se ficar entre dois tamanhos, escolha o maior.",
    roupa: "Medidas do corpo, com fita métrica rente ao corpo: peito na parte mais larga, cintura na linha do umbigo, quadril na parte mais larga.",
    bone: "Meça a circunferência da cabeça passando a fita cerca de 1 cm acima das sobrancelhas e das orelhas."
  };

  const isNike = (b) => /nike|jordan|travis scott|cactus jack|off-white x|sacai|fragment|nocta|stussy x nike/i.test(b);
  const isAdidas = (b) => /adidas|yeezy|pharrell|humanrace|bad bunny/i.test(b);
  const isPants = (n) => /cal[cç]a|short|bermuda|pant|jeans|jogger/i.test(n);

  // Escolhe a tabela pela marca e categoria. Kits não têm tabela.
  function suggest(p) {
    const b = p.brand || "", n = p.name || "", c = p.category;
    if (c === "kits") return null;
    if (c === "tenis") return isNike(b) ? "nike-calcados-masc" : isAdidas(b) ? "adidas-calcados" : "peca-calcado";
    if (c === "bones") return isNike(b) ? "nike-bones" : "peca-bone";
    if (c === "roupas") {
      if (isNike(b)) return isPants(n) ? "nike-calcas-masc" : "nike-camisetas-masc";
      if (isAdidas(b)) return isPants(n) ? "adidas-calcas" : "adidas-camisetas";
      return "peca-roupa";
    }
    return null;
  }

  function fromKey(key) {
    const c = CHARTS[key]; if (!c) return null;
    return { chart: key, title: c.title, source: c.source, kind: c.kind, columns: [...c.columns], rows: c.rows.map((r) => [...r]), note: "" };
  }

  // Tabela final do produto: a editada no painel ou a automática
  function forProduct(p) {
    if (p.measurements && Array.isArray(p.measurements.columns)) return p.measurements;
    const k = suggest(p); return k ? fromKey(k) : null;
  }

  window.SIZECHARTS = { CHARTS, HOWTO, suggest, fromKey, forProduct };
})();

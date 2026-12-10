/* RL DEV · Soluções tecnológicas — Site Advanced Style */
/* TABELAS DE MEDIDAS OFICIAIS DAS MARCAS
   Copiadas das tabelas publicadas pelas próprias marcas (consulta em 10/12/2026):
   - Nike / Jordan: https://static.nike.com.br/web/prd/tabela-de-medidas.html
     (é a mesma tabela que a Nike Brasil abre em "Tabela de medidas" nas páginas de produto)
   - adidas: https://www.adidas.com/us/help/size_charts
   - New Balance: https://dk.newbalance.eu/en/size-guide.html
   - ASICS: https://www.asics.com.br/tabela-de-medidas
   - Converse: https://www.converse.com/uk/en/size-chart-guide?id=men
   - Vans: https://www.vans.com/en-us/help/size-charts?product=shoes
   - New Era (bonés 59FIFTY): https://neweracap.com/pages/sizing-chart
   O site escolhe a tabela automaticamente pela marca e categoria do produto.
   No painel, o dono pode editar a tabela de cada peça (ex.: medidas reais da peça). */
(function () {
  const NIKE = { name: "Nike Brasil", url: "https://static.nike.com.br/web/prd/tabela-de-medidas.html" };
  const ADIDAS = { name: "adidas", url: "https://www.adidas.com/us/help/size_charts" };
  const NB = { name: "New Balance", url: "https://dk.newbalance.eu/en/size-guide.html" };
  const ASICS = { name: "ASICS Brasil", url: "https://www.asics.com.br/tabela-de-medidas" };
  const CONVERSE = { name: "Converse", url: "https://www.converse.com/uk/en/size-chart-guide?id=men" };
  const VANS = { name: "Vans", url: "https://www.vans.com/en-us/help/size-charts?product=shoes" };
  const NEWERA = { name: "New Era", url: "https://neweracap.com/pages/sizing-chart" };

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
    "newbalance-calcados": {
      title: "Tênis adulto (New Balance)", source: NB, kind: "calcado",
      columns: ["US masc.", "US fem.", "UK", "EU", "Comprimento do pé (cm)"],
      rows: [["2.5","4","2","34","20,5"],["3","4.5","2.5","35","21"],["3.5","5","3","35.5","21,5"],["4","5.5","3.5","36","22"],["4.5","6","4","37","22,5"],["5","6.5","4.5","37.5","23"],["5.5","7","5","38","23,5"],["6","7.5","5.5","38.5","24"],["6.5","8","6","39.5","24,5"],["7","8.5","6.5","40","25"],["7.5","9","7","40.5","25,5"],["8","9.5","7.5","41.5","26"],["8.5","10","8","42","26,5"],["9","10.5","8.5","42.5","27"],["9.5","11","9","43","27,5"],["10","11.5","9.5","44","28"],["10.5","12","10","44.5","28,5"],["11","12.5","10.5","45","29"],["11.5","13","11","45.5","29,5"],["12","13.5","11.5","46.5","30"],["12.5","14","12","47","30,5"],["13","14.5","12.5","47.5","31"],["13.5","15","13","48.5","31,5"],["14","15.5","13.5","49","32"],["15","16.5","14.5","50","33"]]
    },
    "asics-calcados-masc": {
      title: "Tênis masculino (ASICS)", source: ASICS, kind: "calcado",
      columns: ["BR", "EU", "UK", "US", "CM"],
      rows: [["34","36","3","4","22,5"],["35","37","3.5","4.5","23"],["36","37.5","4","5.5","23,5"],["37","38","4.5","6.5","24"],["38","40.5","6.5","7.5","25,5"],["39","41.5","7","8","26"],["40","42.5","8","9","27"],["41","43.5","8.5","9.5","27,5"],["42","44.5","9.5","10.5","28,25"],["43","46","10.5","11.5","29"],["44","46.5","11","12","29,5"],["45","47","11.5","12.5","30"],["46","48","12","13","30,5"]]
    },
    "asics-calcados-fem": {
      title: "Tênis feminino (ASICS)", source: ASICS, kind: "calcado",
      columns: ["BR", "EU", "UK", "US", "CM"],
      rows: [["34","36","3.5","5.5","22,75"],["35","37.5","4.5","6.5","23,5"],["36","38","5","7","24"],["37","39","5.5","7.5","24,5"],["38","40","6.5","8.5","25,5"],["39","40.5","7","9","25,75"],["40","42","8","10","26,5"]]
    },
    "converse-calcados": {
      title: "Tênis (Converse · Chuck Taylor All Star e Chuck 70)", source: CONVERSE, kind: "calcado",
      note: "A Converse informa que o Chuck Taylor veste grande: recomenda meio número abaixo.",
      columns: ["US masc.", "US fem.", "UK", "EU", "Comprimento (cm)"],
      rows: [["3","5","3","35","22"],["3.5","5.5","3.5","36","22,5"],["4","6","4","36.5","23"],["4.5","6.5","4.5","37","23,5"],["5","7","5","37.5","24"],["5.5","7.5","5.5","38","24,5"],["6","8","6","39","24,5"],["6.5","8.5","6.5","39.5","25"],["7","9","7","40","25,5"],["7.5","9.5","7.5","41","26"],["8","10","8","41.5","26,5"],["8.5","10.5","8.5","42","27"],["9","11","9","42.5","27,5"],["9.5","11.5","9.5","43","28"],["10","12","10","44","28,5"],["10.5","12.5","10.5","44.5","29"],["11","13","11","45","29,5"],["11.5","13.5","11.5","46","30"],["12","14","12","46.5","30,5"],["13","15","13","48","31,5"],["14","16","14","49","32"],["15","17","15","50","33"]]
    },
    "vans-calcados": {
      title: "Tênis unissex (Vans)", source: VANS, kind: "calcado",
      columns: ["US masc.", "US fem.", "UK", "EU", "JP / cm"],
      rows: [["-","5","2.5","34.5","21,5"],["-","5.5","3","35","22"],["-","6","3.5","36","22,5"],["-","6.5","4","36.5","23"],["-","7","4.5","37","23,5"],["-","7.5","5","38","24"],["6.5","8","5.5","38.5","24,5"],["7","8.5","6","39","25"],["7.5","9","6.5","40","25,5"],["8","9.5","7","40.5","26"],["8.5","10","7.5","41","26,5"],["9","10.5","8","42","27"],["9.5","11","8.5","42.5","27,5"],["10","11.5","9","43","28"],["10.5","-","9.5","44","28,5"],["11","-","10","44.5","29"],["11.5","-","10.5","45","29,5"],["12","-","11","46","30"],["13","-","12","47","31"],["14","-","13","48","32"],["15","-","14","49","33"],["16","-","15","50","34"]]
    },
    "newera-bones": {
      title: "Bonés fechados 59FIFTY (New Era)", source: NEWERA, kind: "bone",
      note: "Entre dois tamanhos, a New Era recomenda o maior.",
      columns: ["Tamanho do boné", "Circunferência da cabeça (cm)"],
      rows: [["7","55,8"],["7 1/8","56,8"],["7 1/4","57,7"],["7 3/8","58,7"],["7 1/2","59,6"],["7 5/8","60,6"],["7 3/4","61,5"],["7 7/8","62,5"],["8","63,5"]]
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
  const isNB = (b) => /new balance|\bnb\b|joe freshgoods|aim[eé] leon dor[eé]/i.test(b);
  const isAsics = (b) => /asics/i.test(b);
  const isConverse = (b) => /converse/i.test(b);
  const isVans = (b) => /\bvans\b/i.test(b);
  const isNewEra = (b, n) => /new era|59fifty/i.test(b + " " + n);
  const isPants = (n) => /cal[cç]a|short|bermuda|pant|jeans|jogger/i.test(n);

  // Escolhe a tabela pela marca e categoria. Kits não têm tabela.
  function suggest(p) {
    const b = p.brand || "", n = p.name || "", c = p.category;
    if (c === "kits") return null;
    if (c === "tenis") {
      if (isNike(b)) return "nike-calcados-masc";
      if (isAdidas(b)) return "adidas-calcados";
      if (isNB(b)) return "newbalance-calcados";
      if (isAsics(b)) return /fem|wmns|women/i.test(n) ? "asics-calcados-fem" : "asics-calcados-masc";
      if (isConverse(b)) return "converse-calcados";
      if (isVans(b)) return "vans-calcados";
      return "peca-calcado";
    }
    if (c === "bones") return isNike(b) ? "nike-bones" : isNewEra(b, n) ? "newera-bones" : "peca-bone";
    if (c === "roupas") {
      if (isNike(b)) return isPants(n) ? "nike-calcas-masc" : "nike-camisetas-masc";
      if (isAdidas(b)) return isPants(n) ? "adidas-calcas" : "adidas-camisetas";
      return "peca-roupa";
    }
    return null;
  }

  function fromKey(key) {
    const c = CHARTS[key]; if (!c) return null;
    return { chart: key, title: c.title, source: c.source, kind: c.kind, columns: [...c.columns], rows: c.rows.map((r) => [...r]), note: c.note || "" };
  }

  // Tabela final do produto: a editada no painel ou a automática
  function forProduct(p) {
    if (p.measurements && Array.isArray(p.measurements.columns)) return p.measurements;
    const k = suggest(p); return k ? fromKey(k) : null;
  }

  window.SIZECHARTS = { CHARTS, HOWTO, suggest, fromKey, forProduct };
})();

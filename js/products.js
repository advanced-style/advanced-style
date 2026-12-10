/* RL DEV · Soluções tecnológicas — Site Advanced Style */
/*
 * Catálogo da Advanced Style.
 * Produtos identificados a partir dos posts do Instagram @advanced.style.
 *
 * Como editar:
 *  - price: valor em reais (número). Deixe null para mostrar "Sob consulta".
 *  - oldPrice: preço "de" para promoções (opcional).
 *  - sizes: tamanhos disponíveis. Vazio = "Consultar tamanhos".
 *  - badge: etiqueta no card ("Novo", "Hype", "Raro", "1/1"...). Opcional.
 *  - ig: link do post original no Instagram.
 */
const PRODUCTS = [
  {
    id: "travis-scott-jordan-1-low-shy-pink",
    brand: "Jordan x Travis Scott",
    name: "Air Jordan 1 Low OG “Sail Shy Pink Muslin”",
    category: "tenis",
    price: null,
    sizes: [],
    badge: "Hype",
    images: ["ts-shy-pink-1", "ts-shy-pink-2", "ts-shy-pink-3", "ts-shy-pink-4"],
    desc: "Um dos modelos mais desejados da collab Jordan x Travis Scott de 2026. Tons suaves de creme e rosa, Swoosh invertido característico do Cactus Jack e acabamento premium. Entrou na lista dos mais procurados por colecionadores.",
    ig: "https://www.instagram.com/p/DfCsWwsERIV/"
  },
  {
    id: "travis-scott-jordan-1-low-tropical-pink",
    brand: "Jordan x Travis Scott",
    name: "Air Jordan 1 Low OG “Sail Tropical Pink”",
    category: "tenis",
    price: null,
    sizes: [],
    badge: "Novo",
    images: ["ts-tropical-pink-1", "ts-tropical-pink-2", "ts-tropical-pink-3", "ts-tropical-pink-4"],
    desc: "O primeiro Jordan Low do Travis Scott lançado no Brasil. Combinação de couro e camurça com solado de borracha, unindo qualidade máxima e conforto no uso diário.",
    ig: "https://www.instagram.com/p/DexUB5gmNqo/"
  },
  {
    id: "travis-scott-jordan-1-low-black-phantom",
    brand: "Jordan x Travis Scott",
    name: "Air Jordan 1 Low OG SP “Black Phantom”",
    category: "tenis",
    price: null,
    sizes: [],
    badge: "Raro",
    images: ["ts-black-phantom-1", "ts-black-phantom-2", "ts-black-phantom-3"],
    desc: "Cabedal em nobuck preto com sobreposições de camurça no mesmo tom e costura branca contrastante. Swoosh reverso no lado externo e branding Cactus Jack. Está no Top 5 dos sneakers mais exclusivos da loja.",
    ig: "https://www.instagram.com/p/DVwdXZOjvDM/"
  },
  {
    id: "travis-scott-fragment-jordan-1-low",
    brand: "Jordan x Travis Scott x Fragment",
    name: "Air Jordan 1 Low OG “Fragment”",
    category: "tenis",
    price: null,
    sizes: [],
    badge: "Raro",
    images: ["ts-fragment-1", "ts-fragment-2", "ts-fragment-3"],
    desc: "A collab tripla entre Jordan, Travis Scott e Fragment Design de Hiroshi Fujiwara. Base branca com Swoosh azul invertido — um clássico moderno do universo sneaker.",
    ig: "https://www.instagram.com/p/DdLut7sll9D/"
  },
  {
    id: "adidas-pharrell-jellyfish-triple-black",
    brand: "Adidas x Pharrell",
    name: "Adistar Jellyfish “Triple Black”",
    category: "tenis",
    price: null,
    sizes: [],
    badge: "Hype",
    images: ["jellyfish-black-1", "jellyfish-black-2", "jellyfish-black-3"],
    desc: "Construído sobre a base robusta do Adistar Cushion 3, o Jellyfish reinventa o cabedal de alta performance como uma escultura vestível. Versão totalmente preta, revelada por Pusha T e vista na Semana de Moda de Paris.",
    ig: "https://www.instagram.com/p/DV_ucKtDiUv/"
  },
  {
    id: "adidas-pharrell-jellyfish-royal-blue",
    brand: "Adidas x Pharrell",
    name: "Adistar Jellyfish “Royal Blue”",
    category: "tenis",
    price: null,
    sizes: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"],
    badge: "Top 5",
    images: ["jellyfish-royal-1", "jellyfish-royal-2", "jellyfish-royal-3"],
    desc: "A estética experimental de Pharrell Williams encontra a herança esportiva da Adidas. Design futurista inspirado em formas orgânicas, com branco, preto e azul royal. Número 1 no Top 5 dos sneakers mais exclusivos da loja.",
    ig: "https://www.instagram.com/p/DVbSwfKjo7c/"
  },
  {
    id: "maison-mihara-yasuhiro-original-sole",
    brand: "Maison Mihara Yasuhiro",
    name: "Original Sole Canvas Low — Preto",
    category: "tenis",
    price: null,
    sizes: [],
    badge: "",
    images: ["mihara-original-sole-1", "mihara-original-sole-2", "mihara-original-sole-3"],
    desc: "A marca japonesa mais comentada do momento. Lona preta, solado esculpido à mão com aspecto derretido e cadarço oversized — para quem busca um estilo moderno e sofisticado.",
    ig: "https://www.instagram.com/p/DdjUNLKjhzv/"
  },
  {
    id: "corteiz-denim-jacket-alcatraz",
    brand: "Corteiz",
    name: "Denim Jacket “Alcatraz Pattern”",
    category: "roupas",
    price: null,
    sizes: [],
    badge: "Novo",
    images: ["corteiz-alcatraz-1", "corteiz-alcatraz-2", "corteiz-alcatraz-3"],
    desc: "Jaqueta jeans preta da Corteiz com estampa Alcatraz all-over e costura contrastante. Peça central do kit All Black ao lado do Jordan 1 Low “Black Phantom”.",
    ig: "https://www.instagram.com/p/DWAO3tjDkoi/"
  },
  {
    id: "palace-nike-t-shirt-cinza",
    brand: "Palace x Nike",
    name: "Palace x Nike T-Shirt — Cinza Escuro",
    category: "roupas",
    price: null,
    sizes: ["M"],
    badge: "1/1",
    images: ["palace-nike-tee-1", "palace-nike-tee-2", "palace-nike-tee-3"],
    desc: "Camiseta da collab entre Nike e Palace Skateboards, com o Tri-Ferg e o Swoosh em verde neon. Peça rara — apenas 1 unidade disponível.",
    ig: "https://www.instagram.com/p/DWHudAtjpBB/"
  },
  {
    id: "palace-jcc-knit-crew",
    brand: "Palace x JCC+",
    name: "Knit Crew — Xadrez Multicolor",
    category: "roupas",
    price: null,
    sizes: ["G"],
    badge: "1/1",
    images: ["palace-jcc-knit-1", "palace-jcc-knit-2", "palace-jcc-knit-3"],
    desc: "Suéter de tricô da collab Palace x JCC+, com xadrez preto e branco e grafismos coloridos. Tamanho L (G) — único no Brasil.",
    ig: "https://www.instagram.com/p/DVJ3ryHDs9g/"
  },
  {
    id: "oma-studios-barbed-cap",
    brand: "OMA Studios",
    name: "Snapback “Barbed Wire” — Preto",
    category: "bones",
    price: null,
    sizes: ["Único"],
    badge: "Raro",
    images: ["oma-barbed-cap-1", "oma-barbed-cap-2"],
    desc: "Boné OMA Studios com bordado de arame farpado em alto relevo. Modelos banidos da marca, cada vez mais difíceis de encontrar — a nova febre entre artistas e jogadores.",
    ig: "https://www.instagram.com/p/DXpbgI3jywQ/"
  },
  {
    id: "oma-studios-colecao-bones",
    brand: "OMA Studios",
    name: "Coleção de Bonés — +25 modelos",
    category: "bones",
    price: null,
    sizes: ["Único"],
    badge: "1 de cada",
    images: ["oma-collection-1"],
    desc: "Mais de 25 modelos de bonés OMA Studios disponíveis, apenas 1 de cada. O primeiro drop acabou em uma semana — agora com estoque dobrado. Consulte os modelos disponíveis.",
    ig: "https://www.instagram.com/p/DXpbgI3jywQ/"
  },
  {
    id: "kit-vale-supreme-cactus-jack",
    brand: "Vale x Supreme x Cactus Jack",
    name: "Kit Vale Forever — Red",
    category: "kits",
    price: null,
    sizes: [],
    badge: "Novo",
    images: ["kit-vale-cactus-1", "kit-vale-cactus-2"],
    desc: "Kit montado com peças Vale, boné Supreme e Jordan 1 Low Travis Scott. Monte o seu ou leve o look completo — consulte peças e tamanhos.",
    ig: "https://www.instagram.com/p/DfcDn1vIcja/"
  },
  {
    id: "kit-supreme-baseball-jersey",
    brand: "Supreme x Jordan",
    name: "Kit Supreme Baseball Jersey",
    category: "kits",
    price: null,
    sizes: [],
    badge: "",
    images: ["kit-supreme-jersey-1"],
    desc: "Jerseys Supreme “S” em vermelho e rosa, combinados com Jordan 1 Low Travis Scott Shy Pink e Tropical Pink.",
    ig: "https://www.instagram.com/p/DfcDn1vIcja/"
  },
  {
    id: "kit-supreme-eagles",
    brand: "Supreme x Maison Mihara",
    name: "Kit Supreme “Eagles” Hoodie",
    category: "kits",
    price: null,
    sizes: [],
    badge: "",
    images: ["kit-supreme-eagles-1"],
    desc: "Moletom Supreme Eagles 94 com capuz, boné Supreme e Maison Mihara Yasuhiro preto.",
    ig: "https://www.instagram.com/p/DfcDn1vIcja/"
  },
  {
    id: "kit-nike-tech-supreme",
    brand: "Nike x Supreme",
    name: "Kit Tech Fleece Lavanda",
    category: "kits",
    price: null,
    sizes: [],
    badge: "",
    images: ["kit-tech-fleece-1", "kit-tech-fleece-2"],
    desc: "Jaqueta Nike Tech Fleece lavanda, boné Supreme e sneakers camuflados. Um look completo com peças importadas.",
    ig: "https://www.instagram.com/p/DfcDn1vIcja/"
  },
  {
    id: "kit-elite-prada-balenciaga",
    brand: "Prada x Balenciaga x OMA",
    name: "Kit “Elite”",
    category: "kits",
    price: null,
    sizes: [],
    badge: "",
    images: ["kit-elite-1", "kit-elite-2"],
    desc: "Peças de elite para o seu estilo avançado: Prada, Balenciaga, boné OMA Studios e Maison Mihara Yasuhiro.",
    ig: "https://www.instagram.com/p/DdLwJXuFpvQ/"
  }
];

const CATEGORIES = {
  tenis: "Tênis",
  roupas: "Roupas",
  bones: "Bonés",
  kits: "Kits"
};

/* Marcas que a loja trabalha (post de abertura da loja física). */
const BRANDS = [
  "Supreme", "Jordan", "Travis Scott", "Balenciaga", "Palace", "Corteiz",
  "OMA Studios", "Bape", "Vale", "Amiri", "Hellstar", "Nocta",
  "Casablanca", "Louis Vuitton", "Gucci", "Burberry", "Prada", "Maison Mihara Yasuhiro"
];

const STORE = {
  instagram: "https://www.instagram.com/advanced.style/",
  dm: "https://ig.me/m/advanced.style",
  handle: "@advanced.style",
  city: "Vila Madalena · São Paulo"
};

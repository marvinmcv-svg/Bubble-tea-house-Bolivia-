// Todo lo editable del negocio vive acá: contacto, horarios, sabores, carta y extras.
// Precios en bolivianos. `p: null` se muestra como "Consultar".

export const site = {
  name: "Bubble Tea House",
  whatsapp: "59162297897",
  phoneLabel: "62297897",
  address: "Calle Juan de Garay 388, entre Av. Velarde y Av. Ejército Nacional",
  city: "Santa Cruz de la Sierra, Bolivia",
  geo: { lat: -17.7960866, lng: -63.1814443 },
  maps: "https://www.google.com/maps/search/?api=1&query=Bubble+Tea+House+Garden&query_place_id=ChIJ0wRc4Nfp8ZMRyDQPAG5pERU",
  instagram: "https://www.instagram.com/bubbleteahouse.bo/",
  tiktok: "https://www.tiktok.com/@bubbleteahouse.scz",
  facebook: "https://www.facebook.com/BTHbolivia/",
  // 0 = domingo. Los lunes se cierra.
  hours: { closedDays: [1], open: 9, close: 21 },
};

/** Páginas del menú principal y del pie */
export const pages = [["/carta", "Carta"], ["/arma-el-tuyo", "Armá el tuyo"], ["/nosotros", "La casa"], ["/visitanos", "Visitanos"]];

export type Flavour = {
  id: string;
  name: string;
  word: string;
  /** Ancho de la palabra en em, para ajustarla a la pantalla sin saltos */
  em: number;
  line: string;
  has: string[];
  price: number | null;
  /** Título de la animación de llenado y sus capas, en orden de caída: primero lo de abajo de la columna */
  fill: string;
  layers: [string, string][];
  cup: string;
  /** Proporción ancho/alto del recorte */
  ratio: number;
  bg: string;
  glow: string;
  ink: string;
  pearl: string;
  props: { src: string; ratio: number; side: "l" | "r"; y: number; size: number; rot: number; flip?: boolean; /** Cuánto asoma: los recortes rectos quedan fuera de pantalla */ bleed?: number }[];
};

export const flavours: Flavour[] = [
  {
    id: "sandia", name: "Sandía & Coco", word: "SANDÍA", em: 2.82,
    line: "La frescura de la sandía con la cremosidad del coco. Para sobrevivir al calorcito cruceño.",
    has: ["Sandía", "Coco", "Bobas de la casa"], price: 39,
    fill: "El verano, en capas",
    layers: [["Coco cremoso", "La base suave y bien fría."], ["Sandía fresca", "Pura frescura para el calor."], ["Bobas de la casa", "Suaves, en caramelo de la casa."]],
    cup: "/img/cup-sandia.webp", ratio: 537 / 875, bg: "#ff8dab", glow: "#ffc3d1", ink: "#43061a", pearl: "#1d0f0c",
    props: [
      { src: "/img/fx-sandia.webp", ratio: 368 / 365, side: "l", y: -0.28, size: 0.36, rot: -0.12 },
      { src: "/img/fx-coco.webp", ratio: 356 / 366, side: "r", y: -0.02, size: 0.32, rot: 0.1 },
    ],
  },
  {
    id: "sagu-tropical", name: "Sagú Tropical", word: "TROPICAL", em: 3.58,
    line: "Trocitos y budín de mango en leche de coco, con popping de maracuyá que explota en cada sorbo.",
    has: ["Mango", "Gelatina de piña", "Sagú", "Popping de maracuyá"], price: 39,
    fill: "Un postre tropical",
    layers: [["Leche de coco y condensada", "La base cremosa que une todo."], ["Mango", "En trocitos, para morder."], ["Sagú", "Perlitas chiquitas y suaves."], ["Gelatina de piña", "Cubitos que tiemblan."], ["Popping de maracuyá", "El toque ácido que explota."], ["Budín de mango", "El toque de postre."]],
    cup: "/img/cup-tropical.webp", ratio: 742 / 1063, bg: "#137a3b", glow: "#35ad5a", ink: "#ffffff", pearl: "#ffb21a",
    props: [
      { src: "/img/fx-mango.webp", ratio: 515 / 420, side: "l", y: -0.33, size: 0.34, rot: -1.5 },
      { src: "/img/fx-maracuya.webp", ratio: 314 / 283, side: "r", y: -0.09, size: 0.3, rot: 1.45, bleed: 0.3 },
    ],
  },
  {
    id: "acai", name: "Açaí & Leche Condensada", word: "AÇAÍ", em: 1.76,
    line: "Un sabor amazónico, cremoso y exótico, con popping de mora. Disponible por temporada.",
    has: ["Açaí", "Leche condensada", "Popping de mora"], price: 39,
    fill: "Del Amazonas al vaso",
    layers: [["Leche condensada", "Las vetas dulces del vaso."], ["Açaí", "Cremoso, frío y exótico."], ["Popping de mora", "Explota en cada sorbo."]],
    cup: "/img/cup-acai.webp", ratio: 566 / 927, bg: "#571a69", glow: "#8c3aa3", ink: "#ffffff", pearl: "#22081f",
    props: [
      { src: "/img/fx-mora.webp", ratio: 442 / 216, side: "l", y: -0.33, size: 0.22, rot: -1.5, flip: true, bleed: 0.6 },
      { src: "/img/fx-mora.webp", ratio: 442 / 216, side: "r", y: -0.35, size: 0.19, rot: 1.5, bleed: 0.45 },
    ],
  },
  {
    id: "achachairu", name: "Achachairú", word: "ACHACHAIRÚ", em: 4.77,
    line: "La fruta más camba del verano, refrescante y frutal, con popping de maracuyá.",
    has: ["Achachairú", "Popping de maracuyá"], price: 39,
    fill: "Camba hasta el fondo",
    layers: [["Achachairú", "La fruta del verano cruceño."], ["Popping de maracuyá", "El toque ácido que explota."]],
    cup: "/img/cup-achachairu.webp", ratio: 541 / 922, bg: "#ffa21f", glow: "#ffd37a", ink: "#3a1700", pearl: "#ff7a00",
    props: [
      { src: "/img/fx-achachairu.webp", ratio: 292 / 441, side: "r", y: -0.02, size: 0.4, rot: 0.12, bleed: 0.6 },
      { src: "/img/fx-maracuya.webp", ratio: 314 / 283, side: "l", y: -0.28, size: 0.3, rot: -1.45, bleed: 0.5 },
    ],
  },
  {
    id: "sagu-frutos", name: "Sagú Frutos Rojos", word: "FRUTOS", em: 2.87,
    line: "Trocitos y budín de frutilla, gelatina de frambuesa y popping de mora. Un postre para tomar.",
    has: ["Frutilla", "Gelatina de frambuesa", "Sagú", "Popping de mora"], price: null,
    fill: "Un postre que se toma",
    layers: [["Leche y leche condensada", "La base cremosa que une todo."], ["Frutilla fresca", "En trocitos, para morder."], ["Sagú", "Perlitas chiquitas y suaves."], ["Gelatina de frambuesa", "Cubitos que tiemblan."], ["Popping de mora", "Explotan en cada sorbo."], ["Budín de frutilla con leche", "El toque de postre."]],
    cup: "/img/cup-frutos.webp", ratio: 724 / 1064, bg: "#b0122f", glow: "#e2405c", ink: "#ffffff", pearl: "#3a0716",
    props: [
      { src: "/img/fx-frutos.webp", ratio: 460 / 420, side: "l", y: -0.34, size: 0.34, rot: -1.5 },
      { src: "/img/fx-frutilla.webp", ratio: 402 / 263, side: "r", y: -0.07, size: 0.24, rot: 0.2 },
    ],
  },
  {
    id: "sagu-choco", name: "Sagú Chocomanjar", word: "CHOCO", em: 2.42,
    line: "Budín de chocolate y de dulce de leche, sagú y popping de café que explota en cada sorbo.",
    has: ["Chocolate", "Dulce de leche", "Sagú", "Popping de café"], price: null,
    fill: "Chocolate con pajita",
    layers: [["Leche y leche condensada", "La base cremosa que une todo."], ["Sagú", "Perlitas chiquitas y suaves."], ["Popping de café", "Explota en cada sorbo."], ["Budín de dulce de leche", "Suave y bien nuestro."], ["Budín de chocolate", "El toque de postre."]],
    cup: "/img/cup-chocomanjar.webp", ratio: 716 / 1066, bg: "#4b2213", glow: "#8d4a29", ink: "#ffffff", pearl: "#160a06",
    props: [
      { src: "/img/fx-choco.webp", ratio: 432 / 420, side: "r", y: -0.34, size: 0.34, rot: 0.03, bleed: 0.55 },
      { src: "/img/fx-chococubos.webp", ratio: 580 / 488, side: "l", y: -0.04, size: 0.28, rot: -1.45 },
    ],
  },
];

export type MenuItem = { id: string; n: string; d?: string; p: number | null };
export type MenuGroup = { title: string; note?: string; items: MenuItem[] };
export type MenuTab = { id: string; label: string; photo: string; alt: string; groups: MenuGroup[] };

const at = (p: number | null, rows: [string, string, string?][]): MenuItem[] =>
  rows.map(([id, n, d]) => ({ id, n, d, p }));

export const menu: MenuTab[] = [
  {
    id: "temporada", label: "De temporada", photo: "/img/foto-verano.webp",
    alt: "Tres bubble teas de verano brindando bajo las palmeras: achachairú, açaí y sandía con coco",
    groups: [
      { title: "Sabores de verano", note: "700 ml", items: flavours.filter((f) => !f.id.startsWith("sagu")).map((f) => ({ id: f.id, n: f.name, d: f.has.join(", "), p: f.price })) },
      { title: "Bubble Sagú", note: "Un postre para tomar", items: flavours.filter((f) => f.id.startsWith("sagu")).map((f) => ({ id: f.id, n: f.name, d: f.has.join(", "), p: f.price })) },
      { title: "Bubble Dango", note: "Con espuma de queso y dango japonés", items: at(null, [["dango-matcha", "Dango Matcha"], ["dango-cafe", "Dango Café Espresso"], ["dango-choco", "Dango Chocolate"], ["dango-frutilla", "Dango Frutilla"]]) },
    ],
  },
  {
    id: "milk-tea", label: "Milk tea y matcha", photo: "/img/foto-tailandes.webp", alt: "Una mano sostiene un bubble tea tailandés naranja con bobas",
    groups: [
      { title: "Milk Tea", note: "Té negro o verde con especias, leche y bobas", items: at(25, [["clasico", "Clásico"], ["jazmin", "Jazmín", "Taiwán"], ["thai", "Thai", "Tailandia"], ["chai", "Chai", "India"]]) },
      { title: "Matcha", note: "Japonés, herbal y dulce", items: at(25, [["matcha-berry", "Matcha Berry"], ["matcha-coco", "Matcha Coco"], ["matcha-brule", "Matcha Brulé", "Crema brulé, bobas, caramelo, leche y matcha"]]) },
      { title: "Butterfly Pea", note: "La flor azul de Vietnam", items: at(25, [["azul-vainilla", "Azul Vainilla"], ["azul-almendra", "Azul Almendra"], ["coco-azul", "Coco Azul"]]) },
    ],
  },
  {
    id: "indulgentes", label: "Indulgentes", photo: "/img/foto-pistacho.webp", alt: "Una mano sostiene un bubble tea de pistacho con bobas",
    groups: [
      { title: "Indulgentes", note: "Una bobástica explosión de sabores", items: at(27, [["griego", "Yogur Griego", "Yogur griego, té verde, pulpa de fruta y bobas"], ["taro", "Taro"], ["nutella", "Nutella"], ["pistacho", "Pistacho"]]) },
      { title: "Especiales", items: at(25, [["boba-brule", "Boba Brulé", "El más vendido: crema brulé, bobas, caramelo y leche"], ["oreo", "Oreo"], ["dulce-leche", "Dulce de Leche", "Con crema de coco"], ["choco-avellana", "Choco Avellana"], ["flan", "Flan y Caramelo", "Vainilla con caramelo"], ["choco-menta", "Choco Menta"], ["dark", "Dark", "Chocolate suizo"], ["alfresy", "Alfresy"]]) },
      { title: "Mousse y cheese", items: at(25, [["mousse-fresa", "Mousse Fresa"], ["mousse-maracuya", "Mousse Maracuyá", "Pulpa de fruta natural y leches"], ["mousse-mango", "Mousse Mango", "Pulpa de fruta natural y leches"], ["kiwi-cheese", "Kiwi Cheese", "Frappé con mucha cream cheese"]]) },
    ],
  },
  {
    id: "fruitea", label: "Frutales", photo: "/img/foto-berry.webp", alt: "Bebidas de frutos rojos rodeadas de frutillas, moras y arándanos",
    groups: [
      { title: "FruiTea", note: "Té fresco, pulpa natural y popping de frutas", items: at(25, [["frutos-rojos", "Frutos Rojos"], ["marango", "Marango", "Té verde, maracuyá y mango"], ["green-kiwi", "Green Kiwi", "Té verde, manzana verde y kiwi"], ["citrus", "Citrus", "Té verde, naranja y pomelo"], ["naranjilla", "Naranjilla", "Manzanilla, naranja y fresa"], ["manzanilla", "Manzanilla", "Manzanilla, maracuyá y limón"], ["fusionka", "Fusionka", "Té verde y negro, mango y fresa"], ["durazno", "Durazno", "Té negro y canela"]]) },
      { title: "Sparkling Tea", note: "Té y pulpa de fruta con burbujas, 700 ml", items: at(20, [["sp-jengibre", "Jengibre y limón", "Con sprite"], ["sp-verde-jengibre", "Té verde, jengibre y limón", "Con agua con gas"], ["sp-hierbabuena", "Té verde, limón y hierbabuena", "Con sprite"], ["sp-fresa", "Té verde, fresa y hierbabuena", "Con sprite"], ["sp-maracuya", "Té verde y maracuyá", "Con agua con gas"], ["sp-naranja-maracuya", "Manzanilla, naranja y maracuyá", "Con agua con gas"], ["sp-naranja-fresa", "Manzanilla, naranja y fresa", "Con agua con gas"]]) },
    ],
  },
  {
    id: "cafe", label: "Café y calientes", photo: "/img/foto-cafe.webp", alt: "Expreso Latte frío con caramelo y bobas sobre café con hielo",
    groups: [
      { title: "Café con bobas", items: at(25, [["expreso", "Expreso Latte", "Expreso, leche, vainilla y bobas"], ["bobachino", "Bobachino", "Frapuchino de la casa, oreo y chantilly"], ["tiramisu", "Tiramisú", "Café, galleta, chocolate, leche y chantilly"], ["cafe-thai", "Café Thai", "Frappé de coco con leche y expreso"]]) },
      { title: "Snow Tea", note: "Frío o caliente, con cream cheese", items: at(25, [["oolong", "Oolong", "Notas dulces y florales"], ["rooibos", "Rooibos", "Suave y afrutado, sin cafeína"], ["genmaicha", "Genmaicha", "Té verde y arroz integral tostado"]]) },
      { title: "Esenciales calientes", note: "400 ml", items: at(15, [["c-expresso", "Expresso"], ["c-americano", "Americano"], ["c-capuchino", "Capuchino"], ["c-matcha", "Matcha Latte"], ["c-chocolate", "Chocolate"], ["c-te-jengibre", "Té de Jengibre"], ["c-jengibre-latte", "Jengibre Latte"], ["c-manzanilla", "Manzanilla y Miel"]]) },
    ],
  },
  {
    id: "comer", label: "Para comer", photo: "/img/foto-mochi.webp", alt: "Mochi Bites elásticos con crema para dipear",
    groups: [
      { title: "Mochi Bites", note: "Suavecitos y elásticos, con crema para dipear", items: at(30, [["mochi-oreo", "Chocolate con Oreo"], ["mochi-nido", "Leche Nido"], ["mochi-taro", "Taro"], ["mochi-matcha", "Matcha"]]) },
      { title: "Del horno", items: [
        { id: "croffle", n: "Croffle", d: "Mitad croissant, mitad waffle", p: 10 },
        { id: "panini", n: "Panini", d: "Pernil ahumado, quesos y salsa de la casa", p: 20 },
        { id: "croissant", n: "Croissant", d: "Francés, crujiente", p: 10 },
        { id: "mixto", n: "Mixto", d: "Croissant con jamón y queso", p: 15 },
        { id: "emp-integral", n: "Empanada Integral", d: "Chía y avena, rellena de queso", p: 7 },
        { id: "chifon", n: "Chifón Sandwich", d: "Fruta fresca y crema de queso", p: 20 },
      ] },
    ],
  },
];

export const countOf = (t: MenuTab) => t.groups.reduce((a, g) => a + g.items.length, 0);
export const menuTotal = menu.reduce((a, t) => a + countOf(t), 0);

export type Choice = { id: string; n: string; plus?: number };
export type Base = Choice & { p: number; low: string; high: string };

export const builder = {
  base: [
    { id: "clasico", n: "Clásico", p: 25, low: "#b98352", high: "#e3bd92" },
    { id: "thai", n: "Thai", p: 25, low: "#e8701a", high: "#ffb067" },
    { id: "matcha", n: "Matcha", p: 25, low: "#6d9a2e", high: "#cfe0a0" },
    { id: "azul", n: "Butterfly Pea", p: 25, low: "#f3ead9", high: "#3446b8" },
    { id: "taro", n: "Taro", p: 27, low: "#9c86cf", high: "#d9cdf1" },
    { id: "nutella", n: "Nutella", p: 27, low: "#6b3a22", high: "#c99a77" },
    { id: "pistacho", n: "Pistacho", p: 27, low: "#93ad4a", high: "#dfe8ac" },
  ] as Base[],
  leche: [{ id: "entera", n: "Entera" }, { id: "deslactosada", n: "Deslactosada" }, { id: "soya", n: "Soya" }, { id: "coco", n: "Coco", plus: 5 }, { id: "almendra", n: "Almendra", plus: 5 }] as Choice[],
  topping: [{ id: "bobas", n: "Bobas de la casa" }, { id: "popping", n: "Popping" }, { id: "gellys", n: "Gellys de coco" }] as Choice[],
  temperatura: [{ id: "frio", n: "Frío" }, { id: "frappe", n: "Frappé" }, { id: "caliente", n: "Caliente" }] as Choice[],
  hielo: [{ id: "normal", n: "Normal" }, { id: "menos", n: "Menos" }, { id: "sin", n: "Sin hielo" }] as Choice[],
  dulzor: [{ id: "100", n: "Normal" }, { id: "50", n: "Mitad" }, { id: "0", n: "Sin azúcar" }, { id: "estevia", n: "Estevia" }] as Choice[],
  extras: [{ id: "x-bobas", n: "Más bobas", plus: 3 }, { id: "x-popping", n: "Más popping", plus: 5 }, { id: "x-gellys", n: "Gellys de coco", plus: 5 }, { id: "x-brulee", n: "Crème brûlée", plus: 5 }, { id: "x-cheese", n: "Cream cheese", plus: 5 }, { id: "x-oreo", n: "Oreo", plus: 4 }, { id: "x-chantilly", n: "Chantilly", plus: 5 }] as Choice[],
};

export const priceLabel = (p: number | null) => (p === null ? "Consultar" : `Bs ${p}`);

import { NATAL_STOCK, unsplash } from "@/lib/stock-photos";

/**
 * Cardápio de Natal (D-054, D-055). Lista fixa em código enquanto o
 * cardápio não vai para o painel. Preços informados pelo Paulo em 30/11/2026;
 * `priceCents: null` = preço pendente (aparece "Preço a definir" e o item
 * entra no carrinho com o valor a confirmar).
 *
 * Regras do cardápio (Paulo, 30/11/2026): sem camarão, peixe de couro, carne
 * suína ou macarrão com queijo. Combos servem 6 pessoas. Farofas em travessa
 * para 6 pessoas. Ingredientes e alergênicos são confirmados no pedido, nunca
 * deduzidos por esta lista.
 */

export type NatalCourseId =
  "combos" | "principais" | "entradas" | "saladas" | "farofas" | "sobremesas";

export type NatalItem = {
  slug: string;
  name: string;
  /** Combo para 6 pessoas, ou prato individual (conta para o desconto). */
  kind: "combo" | "individual";
  course: NatalCourseId;
  description: string;
  /** O que vem no combo. */
  includes?: string[];
  /** Rendimento ou tamanho, como a cozinha informa. */
  size?: string;
  priceCents: number | null;
  photo: string | null;
  alt: string;
  /** Pratos que combinam (sugestão na página do produto). */
  pairsWith: string[];
};

export const NATAL_COURSES: { id: NatalCourseId; title: string }[] = [
  { id: "combos", title: "Combos para 6 pessoas" },
  { id: "principais", title: "Pratos principais" },
  { id: "entradas", title: "Entradas e quiches" },
  { id: "saladas", title: "Saladas e acompanhamentos" },
  { id: "farofas", title: "Farofas especiais" },
  { id: "sobremesas", title: "Sobremesas" },
];

/** Último dia para encomendar (informado pelo Paulo). */
export const NATAL_ORDER_DEADLINE = "2026-12-23";
export const NATAL_ORDER_DEADLINE_LABEL = "23 de dezembro";

/** Monte seu combo: a partir de 3 pratos individuais diferentes, 5% off. */
export const NATAL_COMBO_MIN = 3;
export const NATAL_COMBO_RATE = 0.05;

const foto = (file: string) => `/fotos/natal/${file}.webp`;
const stock = (k: keyof typeof NATAL_STOCK) => unsplash(NATAL_STOCK[k]);
const COMBO_TEXT =
  "Combo completo para 6 pessoas: o prato principal e três acompanhamentos, prontos para a mesa.";
const SERVES_6 = "Serve 6 pessoas";
const TRAVESSA_6 = "Travessa para 6 pessoas";

export const NATAL_ITEMS: NatalItem[] = [
  // Combos para 6 pessoas
  {
    slug: "natal-combo-frango-assado",
    name: "Frango Assado Especial",
    kind: "combo",
    course: "combos",
    description: COMBO_TEXT,
    includes: [
      "Frango assado com ervas",
      "Arroz à grega",
      "Batatas douradas",
      "Farofa natalina",
    ],
    size: SERVES_6,
    priceCents: 54000,
    photo: stock("frango"),
    alt: "Frango assado com ervas, arroz à grega, batatas douradas e farofa natalina",
    pairsWith: ["natal-pudim", "natal-pave", "natal-salada-grao-de-bico"],
  },
  {
    slug: "natal-combo-strogonoff",
    name: "Strogonoff de Frango",
    kind: "combo",
    course: "combos",
    description: COMBO_TEXT,
    includes: [
      "Strogonoff de frango",
      "Arroz branco",
      "Batata palha",
      "Salada tropical",
    ],
    size: SERVES_6,
    priceCents: 45000,
    photo: stock("strogonoff"),
    alt: "Strogonoff de frango com arroz branco, batata palha e salada tropical",
    pairsWith: ["natal-pave", "natal-pudim", "natal-farofa-natalina"],
  },
  {
    slug: "natal-combo-medalhao",
    name: "Medalhão ao Molho Madeira",
    kind: "combo",
    course: "combos",
    description: COMBO_TEXT,
    includes: [
      "Medalhões ao molho madeira",
      "Purê de batatas",
      "Arroz com brócolis",
      "Legumes salteados",
    ],
    size: SERVES_6,
    priceCents: 69000,
    photo: stock("medalhao"),
    alt: "Medalhões ao molho madeira com purê de batatas, arroz com brócolis e legumes",
    pairsWith: ["natal-pave", "natal-farofa-natalina", "natal-pudim"],
  },
  {
    slug: "natal-combo-vegetariano",
    name: "Vegetariano Especial",
    kind: "combo",
    course: "combos",
    description: COMBO_TEXT,
    includes: [
      "Legumes recheados",
      "Arroz com castanhas",
      "Purê de macaxeira",
      "Farofa especial de legumes",
    ],
    size: SERVES_6,
    priceCents: 48000,
    photo: stock("vegetariano"),
    alt: "Legumes recheados com arroz com castanhas, purê de macaxeira e farofa de legumes",
    pairsWith: [
      "natal-farofa-nutritiva",
      "natal-quiche-cogumelos",
      "natal-pudim",
    ],
  },
  {
    slug: "natal-combo-tilapia",
    name: "Tilápia ao Forno",
    kind: "combo",
    course: "combos",
    description: COMBO_TEXT,
    includes: [
      "Filé de tilápia ao forno",
      "Arroz com legumes",
      "Purê de macaxeira",
      "Legumes salteados",
    ],
    size: SERVES_6,
    priceCents: 58500,
    photo: stock("tilapia"),
    alt: "Filé de tilápia ao forno com arroz com legumes, purê de macaxeira e legumes",
    pairsWith: [
      "natal-salada-grao-de-bico",
      "natal-farofa-nutritiva",
      "natal-pave",
    ],
  },
  {
    slug: "natal-combo-bacalhau",
    name: "Bacalhau Especial",
    kind: "combo",
    course: "combos",
    description: COMBO_TEXT,
    includes: [
      "Bacalhau especial ao forno",
      "Batatas com azeite",
      "Arroz com brócolis",
      "Legumes assados",
    ],
    size: SERVES_6,
    priceCents: 84000,
    photo: stock("bacalhau"),
    alt: "Bacalhau ao forno com batatas ao azeite, arroz com brócolis e legumes assados",
    pairsWith: ["natal-bolinho-de-bacalhau", "natal-pudim", "natal-pave"],
  },

  // Pratos principais
  {
    slug: "natal-peru-recheado",
    name: "Peru recheado com farofa natalina",
    kind: "individual",
    course: "principais",
    description:
      "Peru assado inteiro, dourado no forno e recheado com a farofa natalina da casa.",
    size: "Aprox. 5 kg",
    priceCents: null,
    photo: foto("peru-recheado"),
    alt: "Peru assado recheado com farofa, com laço dourado, figos e ameixas na travessa",
    pairsWith: [
      "natal-arroz-natalino",
      "natal-salada-grao-de-bico",
      "natal-pudim",
    ],
  },
  {
    slug: "natal-lombo-de-bacalhau",
    name: "Lombo de bacalhau Gadus morhua",
    kind: "individual",
    course: "principais",
    description:
      "Com tomatinhos confitados, batatas a murro e brócolis regados com azeite português.",
    size: "3 postas, aprox. 1,3 kg",
    priceCents: null,
    photo: foto("lombo-de-bacalhau"),
    alt: "Postas de bacalhau com tomatinhos, batatas a murro e brócolis numa travessa dourada",
    pairsWith: [
      "natal-arroz-natalino",
      "natal-bolinho-de-bacalhau",
      "natal-pave",
    ],
  },

  // Entradas e quiches
  {
    slug: "natal-bolinho-de-bacalhau",
    name: "Bolinho de bacalhau",
    kind: "individual",
    course: "entradas",
    description:
      "Receita da casa, com lascas de bacalhau. Entregue congelado, 30 g cada.",
    size: "20 unidades",
    priceCents: null,
    photo: foto("bolinho-de-bacalhau"),
    alt: "Bolinhos de bacalhau dourados numa boleira, um deles aberto mostrando o recheio",
    pairsWith: [
      "natal-quiche-de-bacalhau",
      "natal-salada-grao-de-bico",
      "natal-lombo-de-bacalhau",
    ],
  },
  {
    slug: "natal-quiche-de-bacalhau",
    name: "Quiche de bacalhau",
    kind: "individual",
    course: "entradas",
    description:
      "Massa crocante com recheio cremoso e lascas de bacalhau, gratinada no forno.",
    size: "Aro 26",
    priceCents: null,
    photo: foto("quiche-de-bacalhau"),
    alt: "Quiche de bacalhau gratinada com uma fatia retirada, sobre prato dourado",
    pairsWith: [
      "natal-salada-grao-de-bico",
      "natal-bolinho-de-bacalhau",
      "natal-quiche-brie-damasco",
    ],
  },
  {
    slug: "natal-quiche-brie-damasco",
    name: "Quiche de brie com damasco",
    kind: "individual",
    course: "entradas",
    description: "Recheio cremoso coberto com fatias de brie e damascos.",
    size: "Aro 26",
    priceCents: null,
    photo: foto("quiche-brie-damasco"),
    alt: "Quiche coberta com fatias de brie e damascos, com uma fatia retirada",
    pairsWith: [
      "natal-quiche-cogumelos",
      "natal-arroz-natalino",
      "natal-farofa-natalina",
    ],
  },
  {
    slug: "natal-quiche-cogumelos",
    name: "Quiche de cogumelos",
    kind: "individual",
    course: "entradas",
    description: "Recheio cremoso de cogumelos, finalizado com tomilho fresco.",
    size: "Aro 26",
    priceCents: null,
    photo: foto("quiche-cogumelos"),
    alt: "Quiche de cogumelos com tomilho fresco, com uma fatia retirada",
    pairsWith: [
      "natal-quiche-brie-damasco",
      "natal-farofa-nutritiva",
      "natal-salada-grao-de-bico",
    ],
  },

  // Saladas e acompanhamentos
  {
    slug: "natal-salada-grao-de-bico",
    name: "Salada de grão-de-bico com lascas de bacalhau",
    kind: "individual",
    course: "saladas",
    description: "Grão-de-bico com lascas de bacalhau, regado com azeite.",
    size: "1 kg",
    priceCents: null,
    photo: foto("salada-grao-de-bico-bacalhau"),
    alt: "Prato fundo com grão-de-bico e lascas de bacalhau",
    pairsWith: [
      "natal-lombo-de-bacalhau",
      "natal-bolinho-de-bacalhau",
      "natal-quiche-de-bacalhau",
    ],
  },
  {
    slug: "natal-arroz-natalino",
    name: "Arroz natalino",
    kind: "individual",
    course: "saladas",
    description: "Com vinho branco, frutas secas e castanhas-do-pará.",
    priceCents: null,
    photo: foto("arroz-natalino"),
    alt: "Tigela de arroz branco com uvas-passas, damasco, cranberry e castanhas",
    pairsWith: [
      "natal-peru-recheado",
      "natal-farofa-natalina",
      "natal-lombo-de-bacalhau",
    ],
  },

  // Farofas especiais (travessa para 6 pessoas)
  {
    slug: "natal-farofa-natalina",
    name: "Farofa Natalina",
    kind: "individual",
    course: "farofas",
    description:
      "Farofa especial com ingredientes selecionados e toque natalino.",
    size: TRAVESSA_6,
    priceCents: 8500,
    photo: "/fotos/farofa-nutritiva-de-soja.webp",
    alt: "Travessa de farofa natalina",
    pairsWith: ["natal-peru-recheado", "natal-arroz-natalino", "natal-pudim"],
  },
  {
    slug: "natal-farofa-nutritiva",
    name: "Farofa Nutritiva da Ângela",
    kind: "individual",
    course: "farofas",
    description:
      "Receita própria preparada com soja, gergelim, farinha de linhaça, farinha de aveia, farinha de mandioca e azeite.",
    size: TRAVESSA_6,
    priceCents: 9000,
    photo: "/fotos/farofa-nutritiva-de-soja.webp",
    alt: "Farofa Nutritiva numa tigela, com grãos de soja ao fundo",
    pairsWith: ["natal-quiche-cogumelos", "natal-arroz-natalino", "natal-pave"],
  },

  // Sobremesas
  {
    slug: "natal-pudim",
    name: "Pudim de Leite Condensado",
    kind: "individual",
    course: "sobremesas",
    description: "O clássico pudim de leite condensado para fechar a ceia.",
    priceCents: null,
    photo: stock("pudim"),
    alt: "Pudim de leite condensado",
    pairsWith: ["natal-pave", "natal-peru-recheado", "natal-farofa-natalina"],
  },
  {
    slug: "natal-pave",
    name: "Pavê de Chocolate",
    kind: "individual",
    course: "sobremesas",
    description: "Pavê de chocolate em camadas, servido gelado.",
    priceCents: null,
    photo: stock("pave"),
    alt: "Pavê de chocolate",
    pairsWith: [
      "natal-pudim",
      "natal-lombo-de-bacalhau",
      "natal-arroz-natalino",
    ],
  },
];

const BY_SLUG = new Map(NATAL_ITEMS.map((i) => [i.slug, i]));

export function natalItem(slug: string): NatalItem | null {
  return BY_SLUG.get(slug) ?? null;
}

export function natalCourseTitle(id: NatalCourseId): string {
  return NATAL_COURSES.find((c) => c.id === id)?.title ?? "";
}

/** Sugestões que combinam, sem repetir e sem itens desconhecidos. */
export function natalPairings(slug: string): NatalItem[] {
  const item = natalItem(slug);
  if (!item) return [];
  return item.pairsWith
    .filter((s) => s !== slug)
    .map((s) => BY_SLUG.get(s))
    .filter((i): i is NatalItem => Boolean(i));
}

/** Rótulo do item no carrinho e nas listas. */
export function natalUnitLabel(item: NatalItem): string {
  return item.size ?? (item.kind === "combo" ? SERVES_6 : "Unidade");
}

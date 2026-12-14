import type {
  StoreCatalog,
  StoreProduct,
} from "@/modules/catalogo/store-types";
import type { StorageKind } from "@/modules/catalogo/types";
import { HORTA_PHOTOS, unsplash } from "@/lib/stock-photos";

/**
 * Horta e Naturais / BOX Orgânico (D-056): itens informados pelo Paulo em
 * 02/12/2026, nas categorias dele. Preço, medida de venda (kg, maço,
 * unidade) e foto ainda não foram informados: o item aparece com "Preço a
 * definir" e entra no carrinho com o valor a confirmar. Sem dado inventado.
 */
export type HortaCategory = {
  slug: string;
  name: string;
  tone: string;
};

export const HORTA_SECTION = {
  slug: "horta-e-naturais",
  name: "Horta e Naturais",
};

export const HORTA_CATEGORIES: HortaCategory[] = [
  {
    slug: "legumes-e-raizes",
    name: "Raízes, tubérculos e derivados",
    tone: "#8a5a3c",
  },
  {
    slug: "verduras-e-folhas",
    name: "Verduras, legumes e temperos",
    tone: "#4f7a3a",
  },
  { slug: "frutas", name: "Frutas", tone: "#d9822b" },
  {
    slug: "frutas-e-produtos-especiais",
    name: "Frutas e produtos especiais",
    tone: "#6b8f47",
  },
  {
    slug: "graos-sementes-e-leguminosas",
    name: "Grãos, sementes e leguminosas",
    tone: "#b08a3e",
  },
];

type Item = [name: string, category: string, storage?: StorageKind];

/** Folhas, temperos frescos e brócolis vão para a geladeira; o resto, ambiente. */
const ITEMS: Item[] = [
  ["Macaxeira", "legumes-e-raizes"],
  ["Batata-doce", "legumes-e-raizes"],
  ["Inhame", "legumes-e-raizes"],
  ["Fruta-pão", "legumes-e-raizes"],

  ["Coentro", "verduras-e-folhas", "refrigerado"],
  ["Cebolinha", "verduras-e-folhas", "refrigerado"],
  ["Tomate-cereja", "verduras-e-folhas"],
  ["Brócolis", "verduras-e-folhas", "refrigerado"],
  ["Couve-flor", "verduras-e-folhas", "refrigerado"],
  ["Couve", "verduras-e-folhas", "refrigerado"],
  ["Quiabo", "verduras-e-folhas", "refrigerado"],
  ["Alecrim", "verduras-e-folhas", "refrigerado"],

  ["Laranja", "frutas"],
  ["Laranja-lima", "frutas"],
  ["Tangerina", "frutas"],
  ["Limão", "frutas"],
  ["Graviola", "frutas"],
  ["Abacaxi", "frutas"],
  ["Abacate", "frutas"],
  ["Manga", "frutas"],
  ["Jaca", "frutas"],
  ["Jabuticaba", "frutas", "refrigerado"],
  ["Banana", "frutas"],
  ["Acerola", "frutas", "refrigerado"],

  ["Coco", "frutas-e-produtos-especiais"],
  ["Água de coco", "frutas-e-produtos-especiais", "refrigerado"],
  ["Cana-de-açúcar", "frutas-e-produtos-especiais"],

  ["Milho", "graos-sementes-e-leguminosas"],
  ["Amendoim", "graos-sementes-e-leguminosas"],
  ["Feijão-preto", "graos-sementes-e-leguminosas"],
  ["Feijão-carioca", "graos-sementes-e-leguminosas"],
  ["Fava", "graos-sementes-e-leguminosas"],
];

const slugify = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const HORTA_PRODUCTS: StoreProduct[] = ITEMS.map(
  ([name, category, storage = "ambiente"]) => {
    const cat = HORTA_CATEGORIES.find((c) => c.slug === category)!;
    const key = slugify(name);
    const photo = HORTA_PHOTOS[key];
    return {
      slug: `horta-${key}`,
      name,
      short: null,
      description: null,
      sectionSlug: HORTA_SECTION.slug,
      sectionName: HORTA_SECTION.name,
      categorySlug: cat.slug,
      categoryName: cat.name,
      path: [HORTA_SECTION.name, cat.name],
      channel: "loja",
      saleUnit: "un",
      unitLabel: "Medida a confirmar",
      priceCents: null,
      quoteOnly: false,
      storage,
      conservation: null,
      origin: null,
      yieldInfo: null,
      portions: null,
      ingredients: [],
      contains: [],
      mayContain: [],
      blockedGroups: [],
      allergensValidated: false,
      diet: [],
      campaigns: [],
      madeToOrder: false,
      available: true,
      inSeason: false,
      cover: photo
        ? { url: photo.startsWith("/") ? photo : unsplash(photo), alt: `${name} (imagem ilustrativa)` }
        : null,
      gallery: [],
      tone: cat.tone,
      isDemo: false,
      comingSoon: false,
    };
  },
);

/**
 * Coloca a horta real no catálogo e tira os itens fictícios de horta da
 * demonstração, para não aparecer "Banana" e "Banana-prata [DEMO]" juntos.
 * Se um item já estiver cadastrado no banco com o mesmo slug, vale o do banco.
 */
export function withHorta(catalog: StoreCatalog): StoreCatalog {
  const kept = catalog.products.filter(
    (p) => !(p.isDemo && p.sectionSlug === HORTA_SECTION.slug),
  );
  const taken = new Set(kept.map((p) => p.slug));
  return {
    ...catalog,
    products: [...kept, ...HORTA_PRODUCTS.filter((p) => !taken.has(p.slug))],
  };
}

import type {
  StoreCatalog,
  StoreProduct,
} from "@/modules/catalogo/store-types";
import {
  NATAL_ITEMS,
  natalCourseTitle,
  natalUnitLabel,
  type NatalItem,
} from "./menu";

/** O cardápio de Natal na forma de produto da loja (página e carrinho). */
export function natalProduct(item: NatalItem): StoreProduct {
  const course = natalCourseTitle(item.course);
  return {
    slug: item.slug,
    name: item.name,
    short: item.description,
    description: item.description,
    sectionSlug: "natal",
    sectionName: "Natal",
    categorySlug: `natal-${item.course}`,
    categoryName: course,
    path: ["Natal", course],
    channel: "encomendas",
    saleUnit: "un",
    unitLabel: natalUnitLabel(item),
    priceCents: item.priceCents,
    quoteOnly: false,
    storage:
      item.slug === "natal-bolinho-de-bacalhau" ? "congelado" : "refrigerado",
    conservation: null,
    origin: null,
    yieldInfo: item.size ?? null,
    portions: item.kind === "combo" ? 6 : null,
    ingredients: [],
    contains: [],
    mayContain: [],
    blockedGroups: [],
    allergensValidated: false,
    diet: [],
    campaigns: ["Natal"],
    madeToOrder: true,
    available: true,
    inSeason: false,
    cover: item.photo ? { url: item.photo, alt: item.alt } : null,
    gallery: [],
    tone: "#3d1216",
    isDemo: false,
    comingSoon: false,
  };
}

export const NATAL_PRODUCTS: StoreProduct[] = NATAL_ITEMS.map(natalProduct);

/** Junta o cardápio de Natal ao catálogo, sem duplicar slugs. */
export function withNatal(catalog: StoreCatalog): StoreCatalog {
  const taken = new Set(catalog.products.map((p) => p.slug));
  return {
    ...catalog,
    products: [
      ...catalog.products,
      ...NATAL_PRODUCTS.filter((p) => !taken.has(p.slug)),
    ],
  };
}

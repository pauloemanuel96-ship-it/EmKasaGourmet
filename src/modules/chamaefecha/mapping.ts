import type { StoreProduct } from "@/modules/catalogo/store-types";
import { NATAL_ORDER_DEADLINE } from "@/modules/natal/menu";
import type { OrderItem } from "@/modules/pedidos/summary";

/** Marca o que veio do site, para nunca mexer no que foi cadastrado lá. */
export const PREFIX = "site:";

export type CatalogItem = {
  external_id: string;
  kind: "product";
  name: string;
  category: string;
  description: string;
  price: number | null;
  active: boolean;
};

const ALLERGENS =
  "Ingredientes e alergênicos: quem confirma é a equipe, nunca afirme por conta própria.";

/**
 * Produto da loja no formato do Chama e Fecha. Demonstração não vai. "Em
 * breve", indisponível e Natal fora do prazo vão desligados: o agente só
 * oferece o que dá para pedir hoje. Sem preço = o agente não informa valor.
 */
export function toCatalog(
  products: StoreProduct[],
  today: string,
): CatalogItem[] {
  return products
    .filter((p) => !p.isDemo)
    .map((p) => ({
      external_id: PREFIX + p.slug,
      kind: "product",
      name: p.name.slice(0, 120),
      category: `${p.sectionName}`.slice(0, 60),
      description: [
        p.description ?? p.short,
        `Medida: ${p.unitLabel}.`,
        p.conservation,
        p.madeToOrder ? "Feito por encomenda." : null,
        ALLERGENS,
      ]
        .filter(Boolean)
        .join(" ")
        .slice(0, 1500),
      price:
        p.quoteOnly || p.comingSoon || p.priceCents === null
          ? null
          : p.priceCents / 100,
      active:
        !p.comingSoon &&
        p.available &&
        !(p.sectionSlug === "natal" && today > NATAL_ORDER_DEADLINE),
    }));
}

/** O que está lá, veio do site e não existe mais aqui: desliga. */
export function toDisable(
  remote: { external_id: string | null; active: boolean }[],
  items: CatalogItem[],
) {
  const here = new Set(items.map((i) => i.external_id));
  return remote
    .filter(
      (r) =>
        r.active &&
        r.external_id?.startsWith(PREFIX) &&
        !here.has(r.external_id),
    )
    .map((r) => ({ external_id: r.external_id as string, active: false }));
}

export type SiteOrder = {
  code: string;
  items: OrderItem[];
  discountCents: number;
  fulfillment: "entrega" | "retirada";
  neighborhood: string | null;
  desiredDate: string | null;
  notes: string | null;
  name: string;
  phone: string;
};

const day = (iso: string) => iso.split("-").reverse().join("/");

/**
 * Lista do site como solicitação: a equipe confirma preço, data e entrega.
 * `linked: false` manda só nome e preço, para itens que ainda não estão lá.
 */
export function toOrder(o: SiteOrder, linked = true) {
  const phone = o.phone.replace(/\D/g, "");
  return {
    external_id: o.code,
    confirmed: false,
    // Com 12 ou 13 dígitos o 55 já veio.
    phone: `+${phone.length <= 11 ? `55${phone}` : phone}`,
    customer_name: o.name,
    delivery: o.fulfillment === "entrega",
    ...(o.fulfillment === "entrega"
      ? { address: `${o.neighborhood}, Aracaju (confirmar endereço)` }
      : {}),
    delivery_fee: 0,
    discount: o.discountCents / 100,
    note: [
      `Site: ${o.code}.`,
      o.desiredDate ? `Para o dia ${day(o.desiredDate)}.` : null,
      o.notes,
    ]
      .filter(Boolean)
      .join(" ")
      .slice(0, 600),
    items: o.items.map((i) => ({
      ...(linked ? { external_id: PREFIX + i.slug } : {}),
      name: i.name,
      note: i.unit.slice(0, 200),
      qty: i.quantity,
      ...(i.price_cents === null
        ? { price_pending: true }
        : { unit_price: i.price_cents / 100 }),
    })),
  };
}

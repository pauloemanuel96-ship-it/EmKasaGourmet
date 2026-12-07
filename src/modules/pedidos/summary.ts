import { formatCents } from "@/lib/money";
import type { StoreProduct } from "@/modules/catalogo/store-types";
import { natalCombo } from "@/modules/natal/combo";

/** Item do pedido como fica gravado: os dados do site no momento do envio. */
export type OrderItem = {
  slug: string;
  name: string;
  unit: string;
  quantity: number;
  /** null = preço ainda a definir. */
  price_cents: number | null;
};

export type OrderTotals = {
  items: OrderItem[];
  subtotalCents: number;
  discountCents: number;
  hasPending: boolean;
};

/**
 * Monta os itens a partir do catálogo do servidor, nunca do preço que veio do
 * navegador. Item de demonstração, "em breve" ou sem preço vai como "a
 * confirmar". Desconto do "monte seu combo" de Natal entra aqui também.
 */
export function buildOrder(
  cart: { slug: string; quantity: number }[],
  find: (
    slug: string,
  ) => Pick<
    StoreProduct,
    "name" | "unitLabel" | "priceCents" | "isDemo" | "comingSoon"
  > | null,
): OrderTotals {
  const merged = new Map<string, number>();
  for (const c of cart)
    merged.set(c.slug, (merged.get(c.slug) ?? 0) + c.quantity);

  const items: OrderItem[] = [...merged].map(([slug, quantity]) => {
    const p = find(slug);
    const price =
      p && !p.isDemo && !p.comingSoon && p.priceCents !== null
        ? p.priceCents
        : null;
    return {
      slug,
      name: p?.name ?? slug,
      unit: p?.unitLabel ?? "Unidade",
      quantity: Math.min(quantity, 99),
      price_cents: price,
    };
  });

  const subtotalCents = items.reduce(
    (t, i) => t + (i.price_cents ?? 0) * i.quantity,
    0,
  );
  const discountCents = natalCombo(
    items.map((i) => ({
      slug: i.slug,
      priceCents: i.price_cents ?? 0,
      quantity: i.quantity,
      pricePending: i.price_cents === null,
    })),
  ).discountCents;

  return {
    items,
    subtotalCents,
    discountCents,
    hasPending: items.some((i) => i.price_cents === null),
  };
}

const day = (iso: string) => iso.split("-").reverse().join("/");

/** Texto que a pessoa manda no WhatsApp, igual ao que ficou no sistema. */
export function whatsappSummary(o: {
  code: string;
  name: string;
  items: OrderItem[];
  subtotalCents: number;
  discountCents: number;
  hasPending: boolean;
  fulfillment: "entrega" | "retirada";
  neighborhood: string | null;
  desiredDate: string | null;
  notes: string | null;
}): string {
  const lines = [
    `Olá! Acabei de enviar a solicitação ${o.code} pela lista de interesses do site da Emkasa.`,
    "",
    ...o.items.map(
      (i) =>
        `• ${i.quantity}x ${i.name} (${i.unit}) — ${
          i.price_cents === null
            ? "preço a confirmar"
            : formatCents(i.price_cents * i.quantity)
        }`,
    ),
    "",
    `Subtotal: ${formatCents(o.subtotalCents)}${o.hasPending ? " + itens a confirmar" : ""}`,
  ];
  if (o.discountCents > 0) {
    lines.push(`Monte seu combo (5%): – ${formatCents(o.discountCents)}`);
  }
  lines.push(
    o.fulfillment === "entrega"
      ? `Entrega no bairro ${o.neighborhood}, Aracaju`
      : "Retirada",
  );
  if (o.desiredDate) lines.push(`Para o dia ${day(o.desiredDate)}`);
  if (o.notes) lines.push(`Obs.: ${o.notes}`);
  lines.push("", `Nome: ${o.name}`);
  return lines.join("\n");
}

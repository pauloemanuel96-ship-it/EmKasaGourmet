import { NATAL_COMBO_MIN, NATAL_COMBO_RATE, natalItem } from "./menu";

export type ComboLine = {
  slug: string;
  priceCents: number;
  quantity: number;
  pricePending?: boolean;
};

export type ComboStatus = {
  /** Pratos individuais de Natal diferentes no carrinho. */
  count: number;
  /** Quantos faltam para ganhar o desconto (0 = já ganhou). */
  missing: number;
  active: boolean;
  /** Desconto sobre os pratos individuais com preço definido. */
  discountCents: number;
};

/**
 * "Monte seu combo" (D-055): com 3 ou mais pratos individuais de Natal
 * diferentes no carrinho, eles ganham 5% de desconto. Combos prontos não
 * contam. Itens com preço pendente contam para o mínimo, mas o desconto só
 * incide sobre o que já tem preço.
 */
export function natalCombo(lines: ComboLine[]): ComboStatus {
  const individual = lines.filter(
    (l) => l.quantity > 0 && natalItem(l.slug)?.kind === "individual",
  );
  const count = new Set(individual.map((l) => l.slug)).size;
  const active = count >= NATAL_COMBO_MIN;
  const base = individual
    .filter((l) => !l.pricePending)
    .reduce((t, l) => t + l.priceCents * l.quantity, 0);
  return {
    count,
    missing: Math.max(0, NATAL_COMBO_MIN - count),
    active,
    discountCents: active ? Math.round(base * NATAL_COMBO_RATE) : 0,
  };
}

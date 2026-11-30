import type { CartSnap } from "@/demo/store";
import type { StoreProduct } from "@/modules/catalogo/store-types";

/**
 * Cópia do produto para o carrinho. Produto sem preço (cadastro pendente ou
 * "em breve") entra com o valor a confirmar, em vez de ficar sem botão.
 */
export function cartSnap(product: StoreProduct, fallbackCents = 0): CartSnap {
  const pending = product.comingSoon || product.priceCents === null;
  return {
    name: product.name,
    unitLabel: product.unitLabel,
    priceCents: pending ? 0 : (product.priceCents ?? fallbackCents),
    storage: product.storage,
    madeToOrder: product.madeToOrder,
    ...(pending ? { pricePending: true } : {}),
  };
}

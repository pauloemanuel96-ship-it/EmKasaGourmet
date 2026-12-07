"use client";

import { useState } from "react";

import Link from "next/link";
import { STORAGE_LABEL, productBySlug, type Storage } from "@/demo/data";
import { availableOf, cartLines, demo, useDemo } from "@/demo/store";
import { formatCents } from "@/lib/money";
import { OrderSent, SendOrder } from "./send-order";
import { NATAL_COMBO_MIN } from "@/modules/natal/menu";
import { natalCombo } from "@/modules/natal/combo";

export function CartView({ whatsapp }: { whatsapp: string | null }) {
  const lines = useDemo(cartLines);
  const state = useDemo((s) => s);
  const [sent, setSent] = useState<{ code: string; summary: string } | null>(
    null,
  );

  if (sent) {
    return <OrderSent {...sent} whatsapp={whatsapp} />;
  }

  if (lines.length === 0) {
    return (
      <div className="bg-sand-200/60 mt-8 flex flex-col items-start gap-4 rounded-(--radius-media) p-8">
        <p className="text-ink-600">Sua lista de interesses está vazia.</p>
        <Link
          href="/loja"
          className="bg-forest-900 text-cream-50 min-h-11 rounded-(--radius-control) px-5 py-3 font-medium"
        >
          Ir para a loja
        </Link>
      </div>
    );
  }

  const groups = new Map<Storage, typeof lines>();
  for (const l of lines) {
    const st =
      productBySlug(l.slug)?.storage ??
      state.cart.find((c) => c.slug === l.slug)?.snap?.storage ??
      "ambiente";
    groups.set(st, [...(groups.get(st) ?? []), l]);
  }
  const subtotal = lines.reduce((t, l) => t + l.priceCents * l.quantity, 0);
  const combo = natalCombo(lines);
  const pending = lines.some((l) => l.pricePending);

  return (
    <div className="mt-8 flex flex-col gap-8">
      {[...groups.entries()].map(([storage, items]) => (
        <section key={storage} aria-labelledby={`g-${storage}`}>
          <h2
            id={`g-${storage}`}
            className="text-ink-600 mb-3 font-sans text-sm font-medium tracking-wide uppercase"
          >
            {STORAGE_LABEL[storage]}
          </h2>
          <ul className="divide-sand-200 bg-paper divide-y rounded-(--radius-media)">
            {items.map((l) => (
              <li
                key={l.slug}
                className="flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <div>
                  <Link
                    href={`/produto/${l.slug}`}
                    className="font-medium hover:underline"
                  >
                    {l.name}
                  </Link>
                  <p className="text-ink-600 text-sm">
                    {l.unitLabel} ·{" "}
                    {l.pricePending
                      ? "Preço a definir"
                      : formatCents(l.priceCents)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div
                    className="border-ink-600/30 flex items-center rounded-(--radius-control) border"
                    role="group"
                    aria-label={`Quantidade de ${l.name}`}
                  >
                    <button
                      type="button"
                      className="min-h-11 min-w-11"
                      aria-label="Diminuir"
                      onClick={() =>
                        demo.setCartQuantity(l.slug, l.quantity - 1)
                      }
                    >
                      –
                    </button>
                    <span className="min-w-6 text-center">{l.quantity}</span>
                    <button
                      type="button"
                      className="min-h-11 min-w-11 disabled:opacity-40"
                      aria-label="Aumentar"
                      disabled={l.quantity >= availableOf(state, l.slug)}
                      onClick={() =>
                        demo.setCartQuantity(l.slug, l.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>
                  <p className="w-24 text-right font-medium">
                    {l.pricePending
                      ? "A confirmar"
                      : formatCents(l.priceCents * l.quantity)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {groups.size > 1 && (
        <p className="bg-sand-200/60 text-ink-600 rounded-(--radius-control) p-4 text-sm">
          Seu pedido tem itens com conservações diferentes. Eles chegam em
          embalagens separadas; guarde os congelados primeiro.
        </p>
      )}
      {combo.count > 0 && (
        <p
          className={`rounded-(--radius-control) p-4 text-sm ${combo.active ? "bg-leaf-500/15 text-forest-900" : "bg-sand-200/60 text-ink-600"}`}
        >
          {combo.active
            ? `Monte seu combo: ${combo.count} pratos individuais de Natal, 5% de desconto${combo.discountCents > 0 ? ` (– ${formatCents(combo.discountCents)})` : " nos itens com preço definido"}.`
            : `Monte seu combo: com ${NATAL_COMBO_MIN} pratos individuais de Natal diferentes você ganha 5% de desconto. Falta${combo.missing > 1 ? "m" : ""} ${combo.missing}.`}{" "}
          {!combo.active && (
            <Link href="/natal#cardapio" className="font-medium underline">
              Ver o cardápio
            </Link>
          )}
        </p>
      )}
      {pending && (
        <p className="bg-sand-200/60 text-ink-600 rounded-(--radius-control) p-4 text-sm">
          Alguns itens ainda estão com o preço a definir. Eles ficam no seu
          pedido e o valor é confirmado com você antes da entrega.
        </p>
      )}
      <div className="border-sand-200 flex flex-wrap items-center justify-between gap-4 border-t pt-6">
        <p className="text-lg">
          Subtotal{" "}
          <strong>{formatCents(subtotal - combo.discountCents)}</strong>
          {combo.discountCents > 0 && (
            <span className="text-leaf-700 ml-2 text-sm">com 5% do combo</span>
          )}
        </p>
      </div>
      <SendOrder
        onSent={setSent}
        cart={lines.map((l) => ({ slug: l.slug, quantity: l.quantity }))}
      />
    </div>
  );
}

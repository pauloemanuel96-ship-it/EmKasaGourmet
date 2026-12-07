"use client";

import { useState } from "react";
import { productBySlug } from "@/demo/data";
import { demo, useDemo } from "@/demo/store";
import type { StoreProduct } from "@/modules/catalogo/store-types";
import { cartSnap } from "@/modules/natal/cart";

/** Botão rápido "Adicionar à lista" dos cartões (Natal e loja, D-063). */
export function NatalAdd({
  product,
  tone = "dark",
  className = "",
}: {
  product: StoreProduct;
  tone?: "dark" | "light";
  className?: string;
}) {
  const inCart = useDemo(
    (s) => s.cart.find((c) => c.slug === product.slug)?.quantity ?? 0,
  );
  const [flash, setFlash] = useState(false);
  const base =
    tone === "dark"
      ? "border-[#f3dfa2]/60 text-[#f3dfa2] hover:bg-[#f3dfa2] hover:text-[#3d1216]"
      : "border-forest-900 text-forest-900 hover:bg-forest-900 hover:text-cream-50";
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const inDemoList =
          product.isDemo && Boolean(productBySlug(product.slug));
        const r = demo.addToCart(
          product.slug,
          1,
          inDemoList ? undefined : cartSnap(product),
        );
        if (r.ok) {
          setFlash(true);
          setTimeout(() => setFlash(false), 1400);
        }
      }}
      aria-label={`Adicionar ${product.name} à minha lista`}
      className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors active:scale-[0.97] ${base} ${className}`}
    >
      {flash
        ? "Adicionado ✓"
        : inCart > 0
          ? `${inCart} na lista +`
          : "Adicionar à lista"}
    </button>
  );
}

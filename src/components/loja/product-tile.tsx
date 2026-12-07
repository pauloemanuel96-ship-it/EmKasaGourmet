"use client";

import Link from "next/link";
import { availableOf, priceOf, useDemo } from "@/demo/store";
import { formatCents } from "@/lib/money";
import type { StoreProduct } from "@/modules/catalogo/store-types";
import type { FitSummary } from "@/modules/familia/schemas";
import { DemoTag } from "./demo-tag";
import { NatalAdd } from "./natal/natal-add";
import { ProductImage } from "./product-image";
import { FlavorMenuButton } from "./sabores/flavor-menu-button";
import { flavorMenuOf } from "@/modules/sabores/menu-request";

const FIT_BADGE = {
  ok: { text: "Serve para a casa", bg: "#3f7a34" },
  diet: { text: "Dieta não confirmada", bg: "#3b7ea1" },
  unknown: { text: "Confira a ficha", bg: "#b97a0c" },
  blocked: { text: "Não serve para", bg: "#c2412d" },
} as const;

export function ProductTile({
  product,
  fit,
}: {
  product: StoreProduct;
  /** Selo "serve para a minha casa": só vem para quem está logado e tem família cadastrada. */
  fit?: FitSummary | "ok";
}) {
  // Na demonstração, preço e estoque vêm do estado do navegador (o painel
  // demo mexe neles). Produto real usa o que veio do banco.
  const demoPrice = useDemo((s) => priceOf(s, product.slug));
  const demoAvailable = useDemo((s) => availableOf(s, product.slug));
  const price = product.comingSoon
    ? null
    : product.isDemo
      ? demoPrice
      : product.priceCents;
  const soldOut = product.isDemo ? demoAvailable === 0 : !product.available;

  return (
    <div className="flex flex-col gap-3">
      <Link
        href={`/produto/${product.slug}`}
        className="group flex flex-col gap-3"
      >
        <div className="relative">
          <ProductImage
            product={product}
            className={`transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-lg ${soldOut ? "opacity-55 grayscale-[35%]" : ""}`}
          />
          {product.isDemo && !product.comingSoon && (
            <DemoTag className="absolute top-3 left-3" />
          )}
          {fit && (
            <span
              className="absolute top-3 right-3 max-w-[70%] truncate rounded-full px-2.5 py-1 text-xs font-medium text-white"
              style={{
                background: FIT_BADGE[fit === "ok" ? "ok" : fit.verdict].bg,
                boxShadow: `0 0 12px ${FIT_BADGE[fit === "ok" ? "ok" : fit.verdict].bg}99`,
              }}
            >
              {fit === "ok"
                ? FIT_BADGE.ok.text
                : fit.verdict === "blocked"
                  ? `${FIT_BADGE.blocked.text} ${fit.names.join(", ")}`
                  : FIT_BADGE[fit.verdict].text}
            </span>
          )}
          {soldOut ? (
            <span className="bg-ink-900/80 absolute bottom-3 left-3 rounded-full px-2 py-1 text-xs font-medium text-white">
              Esgotado
            </span>
          ) : product.madeToOrder || product.quoteOnly ? (
            <span className="bg-terracotta-500 absolute bottom-3 left-3 rounded-full px-2 py-1 text-xs font-medium text-white">
              Sob encomenda
            </span>
          ) : product.inSeason ? (
            <span className="bg-leaf-700 absolute bottom-3 left-3 rounded-full px-2 py-1 text-xs font-medium text-white">
              Época de colheita
            </span>
          ) : null}
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="text-ink-900 font-sans text-base font-medium group-hover:underline">
            {product.name}
          </h3>
          <p className="text-ink-600 text-sm">{product.unitLabel}</p>
          <p className="text-terracotta-500 font-medium">
            {price !== null
              ? formatCents(price)
              : product.quoteOnly
                ? "Sob orçamento"
                : "Preço a definir"}
            {product.isDemo && !product.comingSoon && price !== null && (
              <span className="text-ink-600 ml-1 text-xs font-normal">
                (demo)
              </span>
            )}
          </p>
          {product.diet.length > 0 && (
            <p className="text-leaf-700 text-xs">
              {product.diet.map((d) => d.name).join(" · ")}
            </p>
          )}
        </div>
      </Link>
      {flavorMenuOf(product.slug) ? (
        <FlavorMenuButton
          kind={flavorMenuOf(product.slug)!}
          size="sm"
          className="w-fit"
        />
      ) : (
        !soldOut && (
          <NatalAdd product={product} tone="light" className="w-fit" />
        )
      )}
    </div>
  );
}

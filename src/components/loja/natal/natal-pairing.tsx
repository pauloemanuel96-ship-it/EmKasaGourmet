"use client";

import Link from "next/link";
import { cartLines, useDemo } from "@/demo/store";
import { formatCents } from "@/lib/money";
import type { StoreProduct } from "@/modules/catalogo/store-types";
import { natalCombo } from "@/modules/natal/combo";
import { NATAL_COMBO_MIN } from "@/modules/natal/menu";
import { NatalAdd } from "./natal-add";
import { NatalPhoto } from "./natal-photo";

/**
 * "Combina com" (D-055): sugere pratos para formar um combo. Em pratos
 * individuais, mostra quanto falta para os 5% de desconto.
 */
export function NatalPairing({
  kind,
  current,
  products,
}: {
  kind: "combo" | "individual";
  current: string;
  products: StoreProduct[];
}) {
  const lines = useDemo(cartLines);
  const combo = natalCombo(lines);
  const hasCurrent = lines.some((l) => l.slug === current);
  const steps = Array.from(
    { length: NATAL_COMBO_MIN },
    (_, i) => i < combo.count,
  );

  return (
    <section
      aria-labelledby="combina-titulo"
      className="overflow-hidden rounded-(--radius-media) text-[#faf6ee]"
      style={{
        background:
          "radial-gradient(110% 120% at 100% 0%, #5a1d24 0%, #2a0f12 50%, #0d1d14 100%)",
      }}
    >
      <div className="flex flex-col gap-3 p-5">
        <p className="text-xs font-semibold tracking-widest text-[#f3dfa2] uppercase">
          {kind === "individual" ? "Monte seu combo" : "Complete a mesa"}
        </p>
        <h2 id="combina-titulo" className="text-2xl text-[#faf6ee]">
          Combina com
        </h2>
        {kind === "individual" && (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-[#faf6ee]/80">
              {combo.active
                ? `Combo montado: ${combo.count} pratos individuais com 5% de desconto.`
                : `Leve ${NATAL_COMBO_MIN} pratos individuais diferentes e ganhe 5% de desconto.${combo.count > 0 ? ` Falta${combo.missing > 1 ? "m" : ""} ${combo.missing}.` : hasCurrent ? "" : " Comece por este."}`}
            </p>
            <div className="flex gap-1.5" aria-hidden="true">
              {steps.map((on, i) => (
                <span
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${on ? "bg-[#f3dfa2]" : "bg-[#faf6ee]/15"}`}
                />
              ))}
            </div>
          </div>
        )}
      </div>
      <ul className="grid gap-px bg-[#faf6ee]/10">
        {products.map((p) => (
          <li
            key={p.slug}
            className="flex items-center gap-3 bg-[#140c0d]/80 p-3"
          >
            <Link
              href={`/produto/${p.slug}`}
              className="relative size-16 shrink-0 overflow-hidden rounded-(--radius-control)"
            >
              <NatalPhoto
                src={p.cover?.url ?? null}
                alt={p.cover?.alt ?? p.name}
                name={p.name}
                sizes="64px"
              />
            </Link>
            <div className="min-w-0 flex-1">
              <Link
                href={`/produto/${p.slug}`}
                className="line-clamp-2 text-sm font-medium hover:underline"
              >
                {p.name}
              </Link>
              <p className="text-xs text-[#f3dfa2]">
                {p.priceCents !== null
                  ? formatCents(p.priceCents)
                  : "Preço a definir"}
              </p>
            </div>
            <NatalAdd product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

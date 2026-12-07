"use client";

import Link from "next/link";
import { demo, useDemo } from "@/demo/store";

/** Slug do curso na lista de interesses (o pedido reconhece pelo prefixo). */
export const courseSlug = (slug: string) => `curso-${slug}`;

/**
 * "Quero me inscrever" (D-063): o curso entra na lista de interesses e a
 * inscrição chega para a equipe junto com a solicitação, sem pagamento.
 */
export function CourseSignup({
  slug,
  title,
  format,
}: {
  slug: string;
  title: string;
  format: string;
}) {
  const key = courseSlug(slug);
  const inList = useDemo((s) => s.cart.some((c) => c.slug === key));

  if (inList) {
    return (
      <div className="flex flex-col gap-2">
        <p className="bg-leaf-500/15 text-forest-900 rounded-(--radius-control) px-4 py-2 text-center text-sm font-medium">
          ✓ Na sua lista
        </p>
        <Link
          href="/carrinho"
          className="bg-forest-900 text-cream-50 hover:bg-forest-700 flex min-h-11 items-center justify-center rounded-(--radius-control) px-4 text-sm font-medium"
        >
          Enviar minha inscrição
        </Link>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        demo.addToCart(key, 1, {
          name: `Curso: ${title}`,
          unitLabel: format,
          priceCents: 0,
          pricePending: true,
          storage: "ambiente",
          madeToOrder: false,
        })
      }
      className="bg-forest-900 text-cream-50 hover:bg-forest-700 min-h-11 rounded-(--radius-control) px-4 text-sm font-medium"
    >
      Quero me inscrever
    </button>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { cartLines, useDemo } from "@/demo/store";
import { formatCents } from "@/lib/money";
import { NATAL_PRODUCTS } from "@/modules/natal/catalog";
import { natalCombo } from "@/modules/natal/combo";
import {
  NATAL_COMBO_MIN,
  NATAL_COURSES,
  NATAL_ITEMS,
  NATAL_ORDER_DEADLINE_LABEL,
  type NatalCourseId,
  type NatalItem,
} from "@/modules/natal/menu";
import { NatalAdd } from "./natal-add";
import { NatalPhoto } from "./natal-photo";
import { NatalSignup } from "./natal-signup";

const GOLD = "#f3dfa2";
const productOf = (slug: string) =>
  NATAL_PRODUCTS.find((p) => p.slug === slug)!;

function Card({ item, priority }: { item: NatalItem; priority: boolean }) {
  const product = productOf(item.slug);
  const combo = item.kind === "combo";
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-(--radius-media) border border-[#f3dfa2]/20 bg-[#0d1d14] transition-colors hover:border-[#f3dfa2]/45">
      <div className="relative aspect-[4/5] overflow-hidden">
        <NatalPhoto
          src={item.photo}
          alt={item.alt}
          name={item.name}
          priority={priority}
          sizes="(min-width: 1152px) 280px, (min-width: 640px) 50vw, 100vw"
          className="transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#08130d] via-[#08130d]/20 to-transparent"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {combo ? (
            <span className="rounded-full bg-[#f3dfa2] px-3 py-1 text-xs font-semibold text-[#3d1216]">
              Combo · 6 pessoas
            </span>
          ) : (
            item.size && (
              <span className="rounded-full bg-[#08130d]/70 px-3 py-1 text-xs font-medium text-[#faf6ee] backdrop-blur-sm">
                {item.size}
              </span>
            )
          )}
        </div>
        <h3 className="absolute inset-x-4 bottom-3 font-serif text-2xl leading-tight text-balance text-[#faf6ee]">
          <Link
            href={`/produto/${item.slug}`}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {item.name}
          </Link>
        </h3>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 pt-3">
        {item.includes ? (
          <ul className="grid gap-1 text-sm text-[#faf6ee]/80">
            {item.includes.map((x) => (
              <li key={x} className="flex gap-2">
                <span aria-hidden="true" style={{ color: GOLD }}>
                  ✦
                </span>
                {x}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#faf6ee]/75">{item.description}</p>
        )}
        <div className="relative z-10 mt-auto flex items-center justify-between gap-3 pt-1">
          <p
            className={`font-medium ${item.priceCents !== null ? "text-lg" : "text-sm"}`}
            style={{ color: GOLD }}
          >
            {item.priceCents !== null
              ? formatCents(item.priceCents)
              : "Preço a definir"}
          </p>
          <NatalAdd product={product} />
        </div>
      </div>
    </li>
  );
}

function ComboMeter() {
  const lines = useDemo(cartLines);
  const combo = natalCombo(lines);
  return (
    <div className="flex flex-col gap-3 rounded-(--radius-media) border border-[#f3dfa2]/30 bg-[#f3dfa2]/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-serif text-xl text-[#faf6ee]">
          Monte seu combo e ganhe <span style={{ color: GOLD }}>5%</span>
        </p>
        <p className="text-sm text-[#faf6ee]/75">
          {combo.active
            ? `Pronto: ${combo.count} pratos individuais na sua lista com 5% de desconto.`
            : `Escolha ${NATAL_COMBO_MIN} pratos individuais diferentes (fora dos combos prontos) e o desconto entra sozinho na sua lista.`}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex gap-1.5" aria-hidden="true">
          {Array.from({ length: NATAL_COMBO_MIN }, (_, i) => (
            <span
              key={i}
              className={`grid size-9 place-items-center rounded-full border text-sm font-semibold transition-colors duration-500 ${i < combo.count ? "border-[#f3dfa2] bg-[#f3dfa2] text-[#3d1216]" : "border-[#faf6ee]/25 text-[#faf6ee]/50"}`}
            >
              {i + 1}
            </span>
          ))}
        </div>
        <Link
          href="/carrinho"
          className="text-sm font-medium text-[#f3dfa2] underline-offset-4 hover:underline"
        >
          Ver minha lista
        </Link>
      </div>
    </div>
  );
}

/** Cardápio de Natal (D-054, D-055): filtros, carrinho e monte seu combo. */
export function NatalMenu() {
  const [filter, setFilter] = useState<NatalCourseId | "todos">("todos");
  const courses = NATAL_COURSES.filter(
    (c) =>
      (filter === "todos" || c.id === filter) &&
      NATAL_ITEMS.some((i) => i.course === c.id),
  );
  let index = 0;

  return (
    <section
      id="cardapio"
      aria-labelledby="cardapio-natal-titulo"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-16 sm:px-6"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <p
          className="text-xs font-semibold tracking-widest uppercase"
          style={{ color: GOLD }}
        >
          Cardápio de Natal
        </p>
        <h2
          id="cardapio-natal-titulo"
          className="text-3xl text-[#faf6ee] sm:text-5xl"
        >
          Monte a mesa da sua ceia
        </h2>
        <p className="max-w-xl text-[#faf6ee]/75">
          Combos prontos para 6 pessoas ou pratos avulsos para montar do seu
          jeito. Tudo sob encomenda, feito pela cozinha da Chef Angela.
        </p>
        <p className="mt-1 inline-flex items-center gap-2 rounded-full border border-[#f3dfa2]/40 px-4 py-1.5 text-sm text-[#faf6ee]">
          <span aria-hidden="true" className="fit-dot" />
          Encomendas até {NATAL_ORDER_DEADLINE_LABEL}
        </p>
      </div>

      <div
        role="toolbar"
        aria-label="Filtrar o cardápio"
        className="sticky top-16 z-20 -mx-4 mt-10 flex [scrollbar-width:none] gap-2 overflow-x-auto bg-[#08130d]/85 px-4 py-3 backdrop-blur-md sm:mx-0 sm:flex-wrap sm:justify-center sm:rounded-full sm:px-3"
      >
        {[{ id: "todos" as const, title: "Tudo" }, ...NATAL_COURSES].map(
          (c) => {
            const on = filter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(c.id)}
                className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors ${on ? "border-[#f3dfa2] bg-[#f3dfa2] text-[#3d1216]" : "border-[#faf6ee]/20 text-[#faf6ee]/85 hover:border-[#f3dfa2]/60"}`}
              >
                {c.id === "combos" ? "Combos para 6" : c.title}
              </button>
            );
          },
        )}
      </div>

      <div className="mt-8">
        <ComboMeter />
      </div>

      {courses.map((course) => {
        const items = NATAL_ITEMS.filter((i) => i.course === course.id);
        return (
          <div key={course.id} className="mt-12">
            <h3 className="mb-5 flex items-center gap-3 text-xl text-[#faf6ee] sm:text-2xl">
              <span
                aria-hidden="true"
                className="h-px w-8"
                style={{ background: GOLD }}
              />
              {course.title}
              <span className="text-sm text-[#faf6ee]/50">{items.length}</span>
            </h3>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((item) => (
                <Card key={item.slug} item={item} priority={index++ < 2} />
              ))}
            </ul>
          </div>
        );
      })}

      <p className="mt-6 text-xs text-[#faf6ee]/55">
        Imagens ilustrativas. Pesos aproximados. Ingredientes e alergênicos são
        confirmados com você no pedido. Itens com preço a definir entram na sua
        lista e o valor é confirmado antes da entrega.
      </p>

      <NatalSignup />
    </section>
  );
}

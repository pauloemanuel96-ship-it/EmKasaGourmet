"use client";

import { useState, useTransition } from "react";
import { formatCents } from "@/lib/money";
import { approveMealPlan } from "@/modules/refeicoes/actions";
import {
  checkSelection,
  groupLimit,
  type MealPick,
  type MenuGroup,
} from "@/modules/refeicoes/schemas";

type Props = {
  token: string;
  menu: MenuGroup[];
  quantity: number;
  priceCents: number;
};

const emptyMeal = (menu: MenuGroup[], qty: number): MealPick => ({
  qty,
  picks: Object.fromEntries(menu.map((g) => [g.key, ""])),
});

/** A cliente monta as refeições dentro do cardápio e aprova (D-064). */
export function MealBuilder({ token, menu, quantity, priceCents }: Props) {
  const [meals, setMeals] = useState<MealPick[]>([emptyMeal(menu, 5)]);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<number | null>(null);
  const [pending, start] = useTransition();

  const total = meals.reduce((t, m) => t + m.qty, 0);
  const left = quantity - total;
  const used = (g: MenuGroup) =>
    new Set(meals.map((m) => m.picks[g.key]).filter(Boolean)).size;

  const update = (i: number, next: Partial<MealPick>) =>
    setMeals((all) => all.map((m, j) => (j === i ? { ...m, ...next } : m)));

  if (done !== null) {
    return (
      <div role="status" className="bg-paper rounded-(--radius-media) p-6">
        <p className="text-leaf-700 text-sm font-semibold tracking-widest uppercase">
          Cardápio aprovado
        </p>
        <h2 className="mt-1 text-3xl">Tudo certo! A Chef já pode preparar.</h2>
        <p className="text-ink-600 mt-2">
          Total de {quantity} refeições: {formatCents(done)}. A equipe fala com
          você para combinar entrega e pagamento.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <ul className="grid gap-2 sm:grid-cols-3">
        {menu.map((g) => {
          const limit = groupLimit(g, quantity);
          const n = used(g);
          return (
            <li
              key={g.key}
              className={`rounded-(--radius-control) border px-4 py-3 text-sm ${n > limit ? "border-terracotta-500" : "border-sand-200"}`}
            >
              <strong>{g.label}</strong>: {n} de até {limit} opções
            </li>
          );
        })}
      </ul>

      <ol className="flex flex-col gap-4">
        {meals.map((m, i) => (
          <li
            key={i}
            className="bg-paper border-sand-200 flex flex-col gap-3 rounded-(--radius-media) border p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="font-medium">Combinação {i + 1}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Menos 1 refeição"
                  onClick={() => update(i, { qty: Math.max(1, m.qty - 1) })}
                  className="border-sand-200 size-10 rounded-full border text-lg"
                >
                  −
                </button>
                <span className="min-w-16 text-center" aria-live="polite">
                  {m.qty} {m.qty === 1 ? "refeição" : "refeições"}
                </span>
                <button
                  type="button"
                  aria-label="Mais 1 refeição"
                  onClick={() => update(i, { qty: m.qty + 1 })}
                  className="border-sand-200 size-10 rounded-full border text-lg"
                >
                  +
                </button>
                {meals.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setMeals((all) => all.filter((_, j) => j !== i))
                    }
                    className="text-terracotta-500 ml-2 text-sm underline"
                  >
                    Tirar
                  </button>
                )}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {menu.map((g) => (
                <label key={g.key} className="text-sm">
                  <span className="font-medium">{g.label}</span>
                  <select
                    value={m.picks[g.key] ?? ""}
                    onChange={(e) =>
                      update(i, {
                        picks: { ...m.picks, [g.key]: e.target.value },
                      })
                    }
                    className="border-sand-200 bg-cream-50 mt-1 min-h-11 w-full rounded-(--radius-control) border px-3"
                  >
                    <option value="">Escolha…</option>
                    {g.options.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={left <= 0}
          onClick={() =>
            setMeals((all) => [...all, emptyMeal(menu, Math.min(5, left))])
          }
          className="border-forest-900 text-forest-900 min-h-11 rounded-full border px-5 font-medium disabled:opacity-40"
        >
          + Outra combinação
        </button>
        <p className="text-ink-600 text-sm">
          {left === 0
            ? `${quantity} refeições montadas.`
            : left > 0
              ? `Faltam ${left} refeições.`
              : `Passou ${-left} refeições do total de ${quantity}.`}
        </p>
      </div>

      <div className="bg-sand-200/60 flex flex-col gap-3 rounded-(--radius-media) p-5 sm:flex-row sm:items-center sm:justify-between">
        <p>
          {quantity} × {formatCents(priceCents)} ={" "}
          <strong className="text-forest-900 text-lg">
            {formatCents(quantity * priceCents)}
          </strong>
        </p>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            const problem = checkSelection(menu, quantity, meals);
            if (problem) return setError(problem);
            setError(null);
            start(async () => {
              const r = await approveMealPlan(token, menu, quantity, meals);
              if (r.status === "ok") setDone(r.totalCents);
              else if (r.status === "error") setError(r.message);
            });
          }}
          className="bg-forest-900 text-cream-50 hover:bg-forest-700 min-h-12 rounded-full px-7 font-semibold disabled:opacity-60"
        >
          {pending ? "Aprovando…" : "Aprovar meu cardápio"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-terracotta-500 text-sm">
          {error}
        </p>
      )}
    </div>
  );
}

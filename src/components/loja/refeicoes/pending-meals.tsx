import Link from "next/link";
import { myMealPlans } from "@/modules/refeicoes/queries";
import { mealStatusLabel } from "@/modules/refeicoes/schemas";

/** Aviso no topo do site: cardápio pronto para a cliente aprovar (D-064). */
export async function PendingMealsBar() {
  const pending = (await myMealPlans()).filter((p) => p.status === "enviado");
  if (pending.length === 0) return null;
  const p = pending[0];
  return (
    <div role="status" className="bg-[#fed216] text-[#1c1206]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm sm:px-6">
        <p>
          <strong>Cardápio pendente de aprovação:</strong> suas {p.quantity}{" "}
          refeições da Chef estão prontas para você montar.
        </p>
        <Link
          href={`/cardapio/${p.token}`}
          className="rounded-full bg-[#1c1206] px-4 py-1.5 font-semibold text-[#fed216]"
        >
          Montar e aprovar
        </Link>
      </div>
    </div>
  );
}

/** Minha Casa: pedidos de refeições da pessoa. */
export async function MyMealPlans() {
  const plans = await myMealPlans();
  if (plans.length === 0) return null;
  return (
    <section className="bg-paper mb-10 rounded-(--radius-media) p-5">
      <h2 className="text-2xl">Refeições da Chef</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {plans.map((p) => (
          <li
            key={p.code}
            className="border-sand-200 flex flex-wrap items-center justify-between gap-2 border-t pt-2"
          >
            <span>
              {p.code} · {p.quantity} refeições ·{" "}
              <strong>{mealStatusLabel(p.status)}</strong>
            </span>
            <Link
              href={`/cardapio/${p.token}`}
              className={
                p.status === "enviado"
                  ? "bg-forest-900 text-cream-50 rounded-full px-4 py-1.5 text-sm font-semibold"
                  : "text-sm underline"
              }
            >
              {p.status === "enviado" ? "Montar e aprovar" : "Ver"}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

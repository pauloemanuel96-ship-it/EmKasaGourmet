import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MealBuilder } from "@/components/loja/refeicoes/meal-builder";
import { formatCents } from "@/lib/money";
import { getMealPlanByToken } from "@/modules/refeicoes/queries";
import { mealStatusLabel } from "@/modules/refeicoes/schemas";

export const metadata: Metadata = {
  title: "Seu cardápio",
  robots: { index: false, follow: false },
};

async function Plan({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const plan = await getMealPlanByToken(token);
  if (!plan) {
    return (
      <p className="text-ink-600">
        Não encontramos este cardápio. Confira o link que a equipe mandou ou{" "}
        <Link href="/refeicoes" className="underline">
          faça um novo pedido
        </Link>
        .
      </p>
    );
  }
  return (
    <>
      <h1 className="text-4xl sm:text-5xl">
        Olá, {plan.name}! Monte suas {plan.quantity} refeições.
      </h1>
      <p className="text-ink-600 mt-2">
        Pedido {plan.code} · {mealStatusLabel(plan.status)}
      </p>

      {plan.status === "solicitado" && (
        <p className="bg-paper mt-6 rounded-(--radius-media) p-5">
          A equipe está montando o seu cardápio. Você recebe o aviso assim que
          ele estiver pronto.
        </p>
      )}

      {plan.status === "enviado" && plan.menu && (
        <div className="mt-6 flex flex-col gap-4">
          <p className="text-ink-600 max-w-prose">
            Escolha uma opção de cada grupo para cada combinação e diga quantas
            refeições quer de cada uma. A cada 10 refeições você pode variar
            até:{" "}
            {plan.menu
              .map((g) => `${g.per10} ${g.label.toLowerCase()}`)
              .join(", ")}
            .
          </p>
          <MealBuilder
            token={token}
            menu={plan.menu}
            quantity={plan.quantity}
            priceCents={plan.price_cents_per_meal}
          />
        </div>
      )}

      {plan.selection && plan.status !== "enviado" && plan.menu && (
        <div className="bg-paper mt-6 rounded-(--radius-media) p-5">
          <p className="font-medium">Suas refeições aprovadas</p>
          <ul className="text-ink-600 mt-2 flex flex-col gap-1">
            {plan.selection.map((m, i) => (
              <li key={i}>
                {m.qty} × {plan.menu!.map((g) => m.picks[g.key]).join(" + ")}
              </li>
            ))}
          </ul>
          <p className="mt-3">
            Total:{" "}
            <strong>
              {formatCents(plan.quantity * plan.price_cents_per_meal)}
            </strong>
          </p>
        </div>
      )}
      {plan.status === "enviado" && !plan.menu && (
        <p>Cardápio indisponível. Fale com a equipe.</p>
      )}
    </>
  );
}

export default function CardapioPage(props: {
  params: Promise<{ token: string }>;
}) {
  return (
    <main className="mx-auto max-w-4xl px-4 pt-8 pb-16 sm:px-6">
      <p className="text-leaf-700 text-xs font-medium tracking-widest uppercase">
        Refeições da Chef
      </p>
      <Suspense fallback={<p className="text-ink-600 mt-4">Carregando…</p>}>
        <Plan params={props.params} />
      </Suspense>
    </main>
  );
}

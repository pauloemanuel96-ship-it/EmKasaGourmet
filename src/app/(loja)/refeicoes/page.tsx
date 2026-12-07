import type { Metadata } from "next";
import { Suspense } from "react";
import { MealRequestForm } from "@/components/loja/refeicoes/meal-request-form";
import { formatCents } from "@/lib/money";
import { getStoreCatalog } from "@/modules/catalogo/store";
import { MEAL_PRICE_CENTS } from "@/modules/refeicoes/schemas";

export const metadata: Metadata = {
  title: "Refeições da Chef",
  description:
    "Refeições da semana feitas pela Chef Angela, montadas com você: escolha as opções, aprove o cardápio e receba em casa em Aracaju.",
};

const STEPS = [
  [
    "Peça",
    "Diga quantas refeições (a partir de 10) e do que você gosta e não gosta.",
  ],
  [
    "Receba o cardápio",
    "A equipe monta as opções da semana pensando na sua casa e te manda o link.",
  ],
  [
    "Monte e aprove",
    "Você escolhe as combinações dentro do cardápio e aprova. A gente prepara.",
  ],
];

async function FormWithContact() {
  const { whatsapp } = await getStoreCatalog();
  return <MealRequestForm whatsapp={whatsapp} />;
}

export default function RefeicoesPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 pt-8 sm:px-6">
      <p className="text-leaf-700 text-xs font-medium tracking-widest uppercase">
        Refeições da Chef
      </p>
      <h1 className="mt-1 text-4xl sm:text-5xl">
        A sua semana resolvida, do seu jeito.
      </h1>
      <p className="text-ink-600 mt-3 max-w-prose">
        Refeições feitas pela cozinha da Chef Angela, a{" "}
        <strong className="text-forest-900">
          {formatCents(MEAL_PRICE_CENTS)} cada
        </strong>
        , a partir de 10 unidades (10, 15, 20…). O cardápio é montado com você
        antes de ir para o fogão.
      </p>

      <ol className="mt-8 grid gap-4 sm:grid-cols-3">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="bg-paper rounded-(--radius-media) p-5">
            <span className="bg-forest-900 text-cream-50 grid size-9 place-items-center rounded-full font-semibold">
              {i + 1}
            </span>
            <p className="mt-3 font-medium">{t}</p>
            <p className="text-ink-600 text-sm">{d}</p>
          </li>
        ))}
      </ol>

      <section id="pedir" className="mt-10 scroll-mt-24">
        <h2 className="mb-4 text-2xl">Peça o seu cardápio</h2>
        <Suspense fallback={<MealRequestForm whatsapp={null} />}>
          <FormWithContact />
        </Suspense>
      </section>
    </main>
  );
}

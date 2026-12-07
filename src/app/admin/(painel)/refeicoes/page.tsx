import { Suspense } from "react";
import { MealPlans } from "@/components/admin/refeicoes/meal-plans";
import { AdminPage } from "@/components/admin/page-shell";

export default function Page() {
  return (
    <AdminPage roles={["owner", "admin"]}>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl">Refeições da Chef</h1>
          <p className="text-ink-600 mt-1 max-w-prose text-sm">
            Monte os grupos (proteína, carboidrato, legumes e o que mais
            quiser), diga quantas opções de cada grupo a cliente pode escolher a
            cada 10 refeições e envie. Ela monta e aprova pelo link ou pela
            conta.
          </p>
        </div>
        <Suspense fallback={<p className="text-ink-600">Carregando…</p>}>
          <MealPlans />
        </Suspense>
      </div>
    </AdminPage>
  );
}

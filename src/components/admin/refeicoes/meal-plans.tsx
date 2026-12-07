import { formatCents } from "@/lib/money";
import { siteUrl } from "@/lib/site";
import { whatsappLink } from "@/modules/catalogo/store-types";
import { listMealPlans } from "@/modules/refeicoes/queries";
import { mealStatusLabel } from "@/modules/refeicoes/schemas";
import { MealMenuEditor, MealStatusEditor } from "./menu-editor";

const date = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Maceio",
  });

/** Pedidos de Refeições da Chef: montar cardápio, enviar e acompanhar. */
export async function MealPlans() {
  const plans = await listMealPlans();
  if (plans.length === 0) {
    return (
      <p className="text-ink-600">
        Nenhum pedido de refeições ainda. Eles chegam pela página /refeicoes do
        site.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-6">
      {plans.map((p) => {
        const link = `${siteUrl()}/cardapio/${p.token}`;
        const wa = whatsappLink(
          `55${p.phone.replace(/^55/, "")}`,
          `Olá, ${p.name.split(" ")[0]}! Seu cardápio de ${p.quantity} refeições da Chef está pronto. Monte e aprove por aqui: ${link}`,
        );
        return (
          <li
            key={p.id}
            className="border-sand-200 bg-paper flex flex-col gap-4 rounded-(--radius-media) border p-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-lg font-medium">
                {p.code} · {p.name} · {p.quantity} refeições (
                {formatCents(p.quantity * p.price_cents_per_meal)})
              </p>
              <p className="text-ink-600 text-sm">
                {mealStatusLabel(p.status)} · {date(p.created_at)}
              </p>
            </div>
            <div className="text-ink-600 grid gap-1 text-sm">
              <p>
                WhatsApp {p.phone}
                {p.email ? ` · ${p.email}` : ""}
              </p>
              {p.notes && <p>Gostos: {p.notes}</p>}
              {p.restrictions && (
                <p className="text-terracotta-500">
                  Restrições (confira na ficha técnica): {p.restrictions}
                </p>
              )}
            </div>
            <MealMenuEditor
              id={p.id}
              quantity={p.quantity}
              menu={p.menu}
              locked={!["solicitado", "enviado"].includes(p.status)}
            />
            {p.status === "enviado" && wa && (
              <div className="flex flex-wrap gap-3 text-sm">
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-[#1f7a4a] px-4 py-2 font-semibold text-white"
                >
                  Mandar o link no WhatsApp
                </a>
                <a href={link} target="_blank" className="underline">
                  Abrir o link da cliente
                </a>
              </div>
            )}
            {p.selection && p.menu && (
              <div className="bg-sand-200/50 rounded-(--radius-control) p-4 text-sm">
                <p className="font-medium">Escolha aprovada</p>
                <ul className="mt-1">
                  {p.selection.map((m, i) => (
                    <li key={i}>
                      {m.qty} × {p.menu!.map((g) => m.picks[g.key]).join(" + ")}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <MealStatusEditor
              id={p.id}
              status={p.status}
              staffNotes={p.staff_notes}
            />
          </li>
        );
      })}
    </ul>
  );
}

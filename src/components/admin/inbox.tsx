import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/modules/auth/staff";

type Box = { label: string; count: number; href: string; hint: string };

async function count(
  table: string,
  column: string,
  values: string[],
): Promise<number> {
  const supabase = await createClient();
  const { count: n, error } = await supabase
    .from(table)
    .select("id", { count: "exact", head: true })
    .in(column, values);
  return error ? 0 : (n ?? 0);
}

/**
 * O que chegou de verdade e espera a equipe (auditoria 07/12/2026): fica no
 * topo do painel, acima dos números de demonstração.
 */
export async function AdminInbox() {
  const user = await getCurrentUser();
  if (!user?.role || !["owner", "admin"].includes(user.role)) return null;
  const [orders, chef, mealsNew, mealsApproved] = await Promise.all([
    count("order_requests", "status", ["novo"]),
    count("chef_requests", "status", ["novo"]),
    count("meal_plans", "status", ["solicitado"]),
    count("meal_plans", "status", ["aprovado"]),
  ]);
  const boxes: Box[] = [
    {
      label: "Listas enviadas",
      count: orders,
      href: "/admin/pedidos",
      hint: "Responder no WhatsApp",
    },
    {
      label: "Refeições para montar",
      count: mealsNew,
      href: "/admin/refeicoes",
      hint: "Montar e enviar o cardápio",
    },
    {
      label: "Refeições aprovadas",
      count: mealsApproved,
      href: "/admin/refeicoes",
      hint: "Colocar em produção",
    },
    {
      label: "Chef em casa",
      count: chef,
      href: "/admin/chef",
      hint: "Pedidos novos",
    },
  ];
  const total = boxes.reduce((t, b) => t + b.count, 0);
  return (
    <section aria-labelledby="inbox-title" className="mb-10">
      <h2 id="inbox-title" className="text-2xl">
        {total === 0 ? "Tudo em dia" : `O que precisa de você (${total})`}
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {boxes.map((b) => (
          <li key={b.label}>
            <Link
              href={b.href}
              className={`bg-paper flex h-full flex-col gap-1 rounded-(--radius-media) border p-4 ${b.count > 0 ? "border-terracotta-500" : "border-sand-200"}`}
            >
              <span className="text-3xl font-semibold">{b.count}</span>
              <span className="font-medium">{b.label}</span>
              <span className="text-ink-600 text-sm">{b.hint}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatCents } from "@/lib/money";
import { getCurrentUser } from "@/modules/auth/staff";
import { orderStatusLabel } from "@/modules/pedidos/schemas";

const TZ = "America/Maceio";

/** Primeiro dia do mês corrente em Aracaju, em ISO. */
function monthStart(now = new Date()): string {
  const [y, m] = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
  })
    .format(now)
    .split("-");
  return `${y}-${m}-01T00:00:00-03:00`;
}

function greeting(now = new Date()): string {
  const h = Number(
    new Intl.DateTimeFormat("pt-BR", {
      timeZone: TZ,
      hour: "numeric",
      hour12: false,
    }).format(now),
  );
  return h < 12 ? "Bom dia!" : h < 18 ? "Boa tarde!" : "Boa noite!";
}

type OrderRow = {
  code: string;
  name: string;
  status: string;
  subtotal_cents: number;
  discount_cents: number;
  has_pending: boolean;
  created_at: string;
};

/** Resumo do mês com dados reais (D-067); sem números de demonstração. */
export async function Dashboard() {
  const user = await getCurrentUser();
  const manager = !!user?.role && ["owner", "admin"].includes(user.role);
  const since = monthStart();

  let cards: { label: string; value: string; href: string; hint?: string }[] =
    [];
  let latest: OrderRow[] = [];

  if (manager) {
    const supabase = await createClient();
    const [orders, meals, leads, last] = await Promise.all([
      supabase
        .from("order_requests")
        .select("status, subtotal_cents, discount_cents")
        .gte("created_at", since),
      supabase
        .from("meal_plans")
        .select("status, quantity, price_cents_per_meal")
        .gte("created_at", since),
      supabase
        .from("leads")
        .select("id", { count: "exact", head: true })
        .gte("created_at", since),
      supabase
        .from("order_requests")
        .select(
          "code, name, status, subtotal_cents, discount_cents, has_pending, created_at",
        )
        .order("created_at", { ascending: false })
        .limit(6),
    ]);
    const o = (orders.data ?? []) as Pick<
      OrderRow,
      "status" | "subtotal_cents" | "discount_cents"
    >[];
    const m = (meals.data ?? []) as {
      status: string;
      quantity: number;
      price_cents_per_meal: number;
    }[];
    const closed = o.filter((r) =>
      ["confirmado", "pago", "entregue"].includes(r.status),
    );
    const mealsClosed = m.filter((r) =>
      ["aprovado", "em_producao", "entregue"].includes(r.status),
    );
    const sold =
      closed.reduce((t, r) => t + r.subtotal_cents - r.discount_cents, 0) +
      mealsClosed.reduce((t, r) => t + r.quantity * r.price_cents_per_meal, 0);
    cards = [
      {
        label: "Solicitações no mês",
        value: String(o.filter((r) => r.status !== "cancelado").length),
        href: "/admin/pedidos",
      },
      {
        label: "Fechado no mês",
        value: formatCents(sold),
        href: "/admin/pedidos",
        hint: "Listas confirmadas, pagas ou entregues + refeições aprovadas",
      },
      {
        label: "Refeições aprovadas",
        value: String(mealsClosed.reduce((t, r) => t + r.quantity, 0)),
        href: "/admin/refeicoes",
        hint: "Unidades no mês",
      },
      {
        label: "Contatos novos",
        value: String(leads.count ?? 0),
        href: "/admin/leads",
        hint: "Inscrições no mês",
      },
    ];
    latest = (last.data ?? []) as OrderRow[];
  }

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="text-3xl">{greeting()}</h1>
        <p className="text-ink-600">
          Resumo do mês, com o que entrou pelo site.
        </p>
      </div>

      {manager && (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {cards.map((c) => (
            <li key={c.label}>
              <Link
                href={c.href}
                className="hover:ring-sand-200 bg-paper flex h-full flex-col gap-1 rounded-(--radius-media) p-4 hover:ring-2"
              >
                <span className="text-ink-600 text-xs">{c.label}</span>
                <span className="text-forest-900 font-serif text-2xl">
                  {c.value}
                </span>
                {c.hint && (
                  <span className="text-ink-600 text-[11px] leading-tight">
                    {c.hint}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section aria-labelledby="acoes" className="grid gap-3 sm:grid-cols-2">
        <h2 id="acoes" className="sr-only">
          Atalhos
        </h2>
        <Link
          href="/admin/pedidos"
          className="bg-forest-900 text-cream-50 rounded-(--radius-media) p-5"
        >
          <p className="text-cream-50 font-serif text-xl">
            Responder as solicitações
          </p>
          <p className="text-cream-50/80 text-sm">
            Listas de interesse que chegaram pelo site.
          </p>
        </Link>
        <Link
          href="/admin/refeicoes"
          className="bg-sand-200 rounded-(--radius-media) p-5"
        >
          <p className="text-forest-900 font-serif text-xl">Montar cardápios</p>
          <p className="text-ink-600 text-sm">
            Refeições da Chef esperando o cardápio ou a produção.
          </p>
        </Link>
      </section>

      {manager && (
        <section aria-labelledby="ultimos" className="flex flex-col gap-3">
          <h2 id="ultimos" className="text-2xl">
            Últimas solicitações
          </h2>
          {latest.length === 0 ? (
            <p className="text-ink-600">
              Nenhuma solicitação ainda. Quando alguém enviar a lista pelo site,
              ela aparece aqui.
            </p>
          ) : (
            <ul className="bg-paper divide-sand-200 flex flex-col divide-y rounded-(--radius-media)">
              {latest.map((r) => (
                <li key={r.code}>
                  <Link
                    href="/admin/pedidos"
                    className="flex flex-wrap items-center justify-between gap-2 p-4"
                  >
                    <span>
                      <strong>{r.code}</strong> · {r.name}
                    </span>
                    <span className="text-ink-600 text-sm">
                      {orderStatusLabel(r.status)} ·{" "}
                      {r.has_pending
                        ? "valor a confirmar"
                        : formatCents(r.subtotal_cents - r.discount_cents)}{" "}
                      ·{" "}
                      {new Date(r.created_at).toLocaleDateString("pt-BR", {
                        timeZone: TZ,
                      })}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

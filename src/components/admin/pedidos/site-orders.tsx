import { formatCents } from "@/lib/money";
import { listOrderRequests } from "@/modules/pedidos/queries";
import { orderStatusLabel } from "@/modules/pedidos/schemas";
import { OrderRequestEditor } from "./order-editor";

const when = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});
const day = (iso: string) => iso.split("-").reverse().join("/");

/** Pedidos enviados pelo carrinho do site (D-059), os mais novos primeiro. */
export async function SiteOrders() {
  const rows = await listOrderRequests();
  const open = rows.filter((r) =>
    ["novo", "em_conversa", "confirmado"].includes(r.status),
  );

  return (
    <section className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl">Solicitações do site</h1>
        <p className="text-ink-600">
          Solicitações enviadas pela lista de interesses do site, sem pagamento.
          Confirme com a pessoa pelo WhatsApp e anote aqui o andamento.
        </p>
      </header>

      <dl className="grid gap-3 sm:grid-cols-3">
        {[
          ["Novos", rows.filter((r) => r.status === "novo").length],
          ["Em aberto", open.length],
          ["Entregues", rows.filter((r) => r.status === "entregue").length],
        ].map(([label, value]) => (
          <div
            key={label}
            className="border-sand-200 bg-paper rounded-(--radius-media) border p-4"
          >
            <dt className="text-ink-600 text-sm">{label}</dt>
            <dd className="text-forest-900 mt-1 font-serif text-2xl">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      {rows.length === 0 ? (
        <p className="text-ink-600">
          Nenhuma solicitação ainda. Elas chegam pelo botão &quot;Enviar
          solicitação para a equipe&quot; da lista de interesses.
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((r) => {
            const wa = `https://wa.me/55${r.phone.replace(/^55/, "")}?text=${encodeURIComponent(
              `Olá, ${r.name.split(" ")[0]}! Aqui é da Emkasa, sobre a sua solicitação ${r.code}.`,
            )}`;
            return (
              <li
                key={r.id}
                className="border-sand-200 bg-paper grid gap-4 rounded-(--radius-media) border p-5 md:grid-cols-[1.4fr_1fr]"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <p className="font-serif text-xl">{r.code}</p>
                    <span className="bg-sand-200 rounded-full px-3 py-0.5 text-xs font-medium">
                      {orderStatusLabel(r.status)}
                    </span>
                    <span className="text-ink-600 text-xs">
                      {when.format(new Date(r.created_at))}
                    </span>
                  </div>
                  <p className="text-sm">
                    <strong>{r.name}</strong> ·{" "}
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {r.phone}
                    </a>
                    {r.email && <> · {r.email}</>}
                  </p>
                  <p className="text-ink-600 text-sm">
                    {r.fulfillment === "entrega"
                      ? `Entrega · ${r.neighborhood}`
                      : "Retirada"}
                    {r.desired_date && <> · para {day(r.desired_date)}</>}
                  </p>
                  <ul className="border-sand-200 divide-sand-200 divide-y rounded-(--radius-control) border text-sm">
                    {r.items.map((i) => (
                      <li
                        key={i.slug}
                        className="flex justify-between gap-3 px-3 py-2"
                      >
                        <span>
                          {i.quantity}x {i.name}{" "}
                          <span className="text-ink-600">({i.unit})</span>
                        </span>
                        <span className="shrink-0">
                          {i.price_cents === null
                            ? "a confirmar"
                            : formatCents(i.price_cents * i.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-sm">
                    Subtotal <strong>{formatCents(r.subtotal_cents)}</strong>
                    {r.discount_cents > 0 && (
                      <> · combo – {formatCents(r.discount_cents)}</>
                    )}
                    {r.has_pending && (
                      <span className="text-terracotta-500">
                        {" "}
                        · tem itens a confirmar
                      </span>
                    )}
                  </p>
                  {r.notes && (
                    <p className="bg-sand-200/60 rounded-(--radius-control) p-3 text-sm">
                      {r.notes}
                    </p>
                  )}
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-forest-900 text-cream-50 hover:bg-forest-700 inline-flex min-h-11 w-fit items-center rounded-(--radius-control) px-4 text-sm font-medium"
                  >
                    Responder no WhatsApp
                  </a>
                </div>
                <OrderRequestEditor
                  id={r.id}
                  status={r.status}
                  staffNotes={r.staff_notes}
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

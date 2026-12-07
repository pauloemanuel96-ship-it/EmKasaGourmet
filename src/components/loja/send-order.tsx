"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { demo } from "@/demo/store";
import { whatsappLink } from "@/modules/catalogo/store-types";
import { sendOrder, type SendOrderState } from "@/modules/pedidos/actions";
import { track } from "@/modules/trafego/tracker";

const IDLE: SendOrderState = { status: "idle" };

const field =
  "border-sand-200 bg-paper min-h-12 w-full rounded-(--radius-control) border px-4 text-base";

/**
 * "Enviar pedido para a Emkasa" (D-059): sem pagamento. O pedido vai para o
 * painel e a pessoa pode mandar o mesmo resumo pelo WhatsApp.
 */
export function SendOrder({
  cart,
  onSent,
}: {
  cart: { slug: string; quantity: number }[];
  onSent: (r: { code: string; summary: string }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [fulfillment, setFulfillment] = useState<"entrega" | "retirada">(
    "entrega",
  );
  const [state, action, pending] = useActionState(sendOrder, IDLE);
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const v = state.status === "error" ? (state.values ?? {}) : {};

  useEffect(() => {
    if (state.status !== "ok") return;
    track("order_placed");
    demo.clearCart();
    onSent({ code: state.code, summary: state.summary });
  }, [state, onSent]);

  if (!open) {
    return (
      <div className="flex flex-col items-stretch gap-2 sm:items-end">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="bg-forest-900 text-cream-50 hover:bg-forest-700 min-h-12 rounded-full px-7 font-semibold"
        >
          Enviar solicitação para a equipe
        </button>
        <p className="text-ink-600 text-xs sm:text-right">
          Sem pagamento no site. A equipe confirma valores, data e entrega com
          você pelo WhatsApp.
        </p>
      </div>
    );
  }

  const err = (k: string) =>
    errors[k]?.[0] ? (
      <p className="text-terracotta-500 mt-1 text-sm">{errors[k][0]}</p>
    ) : null;

  return (
    <form
      action={action}
      className="bg-paper border-sand-200 flex flex-col gap-4 rounded-(--radius-media) border p-5 sm:p-6"
    >
      <div>
        <h2 className="text-2xl">Enviar solicitação</h2>
        <p className="text-ink-600 text-sm">
          Sua lista chega direto para a nossa equipe. Nada é cobrado agora: a
          gente confirma tudo com você pelo WhatsApp.
        </p>
      </div>

      <input type="hidden" name="cart" value={JSON.stringify(cart)} />
      <input type="hidden" name="fulfillment" value={fulfillment} />
      {/* campo-isca para robôs: escondido de pessoas e leitores de tela */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ord-name" className="text-sm font-medium">
            Seu nome
          </label>
          <input
            id="ord-name"
            defaultValue={v.name}
            name="name"
            required
            autoComplete="name"
            className={field}
            aria-invalid={Boolean(errors.name)}
          />
          {err("name")}
        </div>
        <div>
          <label htmlFor="ord-phone" className="text-sm font-medium">
            WhatsApp com DDD
          </label>
          <input
            id="ord-phone"
            defaultValue={v.phone}
            name="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            placeholder="(79) 99999-9999"
            className={field}
            aria-invalid={Boolean(errors.phone)}
          />
          {err("phone")}
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-medium">Como prefere receber?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(
            [
              ["entrega", "Entrega"],
              ["retirada", "Retirada"],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={fulfillment === v}
              onClick={() => setFulfillment(v)}
              className={`min-h-12 rounded-(--radius-control) border font-medium transition-colors ${fulfillment === v ? "border-forest-900 bg-forest-900 text-cream-50" : "border-sand-200 hover:border-forest-700"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        {fulfillment === "entrega" && (
          <div>
            <label htmlFor="ord-hood" className="text-sm font-medium">
              Bairro (Aracaju)
            </label>
            <input
              id="ord-hood"
              defaultValue={v.neighborhood}
              name="neighborhood"
              required
              autoComplete="address-level3"
              className={field}
              aria-invalid={Boolean(errors.neighborhood)}
            />
            {err("neighborhood")}
          </div>
        )}
        <div>
          <label htmlFor="ord-date" className="text-sm font-medium">
            Para quando? <span className="text-ink-600">(opcional)</span>
          </label>
          <input
            id="ord-date"
            defaultValue={v.desiredDate}
            name="desiredDate"
            type="date"
            className={field}
            aria-invalid={Boolean(errors.desiredDate)}
          />
          {err("desiredDate")}
        </div>
      </div>

      <div>
        <label htmlFor="ord-email" className="text-sm font-medium">
          E-mail <span className="text-ink-600">(opcional)</span>
        </label>
        <input
          id="ord-email"
          defaultValue={v.email}
          name="email"
          type="email"
          autoComplete="email"
          className={field}
          aria-invalid={Boolean(errors.email)}
        />
        {err("email")}
      </div>

      <div>
        <label htmlFor="ord-notes" className="text-sm font-medium">
          Observações <span className="text-ink-600">(opcional)</span>
        </label>
        <textarea
          id="ord-notes"
          defaultValue={v.notes}
          name="notes"
          rows={3}
          maxLength={600}
          placeholder="Horário, ponto de referência, como prefere ser chamado…"
          className="border-sand-200 bg-paper w-full rounded-(--radius-control) border px-4 py-3"
        />
        {err("notes")}
        <p className="text-ink-600 mt-1 text-xs">
          Tem alergia ou restrição? Conte para a equipe na conversa do WhatsApp.
        </p>
      </div>

      {state.status === "error" && !state.fieldErrors && (
        <p role="alert" className="text-terracotta-500 text-sm">
          {state.message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="bg-forest-900 text-cream-50 hover:bg-forest-700 min-h-12 flex-1 rounded-full px-7 font-semibold disabled:opacity-60 sm:flex-none"
        >
          {pending ? "Enviando…" : "Enviar solicitação"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-ink-600 min-h-12 px-3 text-sm underline-offset-4 hover:underline"
        >
          Voltar
        </button>
      </div>
    </form>
  );
}

/** Confirmação: o código do pedido e o atalho para o WhatsApp. */
export function OrderSent({
  code,
  summary,
  whatsapp,
}: {
  code: string;
  summary: string;
  whatsapp: string | null;
}) {
  const wa = whatsappLink(whatsapp, summary);
  return (
    <div
      role="status"
      className="bg-paper border-sand-200 mt-8 flex flex-col items-start gap-4 rounded-(--radius-media) border p-6 sm:p-8"
    >
      <p className="text-leaf-700 text-sm font-semibold tracking-widest uppercase">
        Solicitação enviada
      </p>
      <h2 className="text-3xl">Recebemos a sua solicitação {code}.</h2>
      <p className="text-ink-600">
        A equipe da Emkasa já está vendo. Vamos falar com você pelo WhatsApp
        para confirmar valores, data e entrega. Nada foi cobrado.
      </p>
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-forest-900 text-cream-50 hover:bg-forest-700 inline-flex min-h-12 items-center rounded-full px-6 font-semibold"
        >
          Mandar a lista no WhatsApp também
        </a>
      )}
      <Link
        href="/loja"
        className="text-forest-900 text-sm font-medium underline-offset-4 hover:underline"
      >
        Continuar na loja
      </Link>
    </div>
  );
}

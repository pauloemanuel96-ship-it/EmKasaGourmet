"use client";

import { useActionState, useState } from "react";
import { formatCents } from "@/lib/money";
import {
  requestMealPlan,
  type MealRequestState,
} from "@/modules/refeicoes/actions";
import {
  MEAL_HEALTH_CONSENT_TEXT,
  MEAL_PRICE_CENTS,
  MEAL_QUANTITIES,
} from "@/modules/refeicoes/schemas";

const IDLE: MealRequestState = { status: "idle" };
const field =
  "border-sand-200 bg-paper min-h-12 w-full rounded-(--radius-control) border px-4";

/** Pedido de Refeições da Chef (D-064): quantidade e preferências. */
export function MealRequestForm({ whatsapp }: { whatsapp: string | null }) {
  const [state, action, pending] = useActionState(requestMealPlan, IDLE);
  const v = state.status === "error" ? (state.values ?? {}) : {};
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const [qty, setQty] = useState(Number(v.quantity) || 10);

  if (state.status === "ok") {
    const wa = whatsapp
      ? `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá! Fiz o pedido ${state.code} de Refeições da Chef pelo site.`)}`
      : null;
    return (
      <div
        role="status"
        className="bg-paper border-sand-200 flex flex-col gap-3 rounded-(--radius-media) border p-6"
      >
        <p className="text-leaf-700 text-sm font-semibold tracking-widest uppercase">
          Pedido recebido
        </p>
        <h2 className="text-3xl">
          Seu pedido {state.code} chegou para a Chef.
        </h2>
        <p className="text-ink-600">
          A equipe monta o seu cardápio com as opções da semana e manda o link
          para você escolher e aprovar. Se você estiver com a conta aberta, ele
          também aparece em Minha Casa.
        </p>
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-forest-900 text-cream-50 inline-flex min-h-12 w-fit items-center rounded-full px-6 font-semibold"
          >
            Avisar no WhatsApp
          </a>
        )}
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
      className="bg-paper border-sand-200 flex flex-col gap-5 rounded-(--radius-media) border p-5 sm:p-7"
    >
      <input type="hidden" name="quantity" value={qty} />
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <fieldset>
        <legend className="font-medium">Quantas refeições?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {MEAL_QUANTITIES.map((q) => (
            <button
              key={q}
              type="button"
              aria-pressed={qty === q}
              onClick={() => setQty(q)}
              className={`min-h-11 min-w-14 rounded-full border px-4 font-medium ${qty === q ? "border-forest-900 bg-forest-900 text-cream-50" : "border-sand-200 hover:border-forest-700"}`}
            >
              {q}
            </button>
          ))}
        </div>
        <p className="text-ink-600 mt-2 text-sm">
          {qty} × {formatCents(MEAL_PRICE_CENTS)} ={" "}
          <strong className="text-forest-900">
            {formatCents(qty * MEAL_PRICE_CENTS)}
          </strong>
        </p>
        {err("quantity")}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ref-name" className="text-sm font-medium">
            Seu nome
          </label>
          <input
            id="ref-name"
            name="name"
            required
            autoComplete="name"
            defaultValue={v.name}
            className={field}
          />
          {err("name")}
        </div>
        <div>
          <label htmlFor="ref-phone" className="text-sm font-medium">
            WhatsApp com DDD
          </label>
          <input
            id="ref-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            defaultValue={v.phone}
            className={field}
          />
          {err("phone")}
        </div>
      </div>
      <div>
        <label htmlFor="ref-email" className="text-sm font-medium">
          E-mail <span className="text-ink-600">(opcional)</span>
        </label>
        <input
          id="ref-email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={v.email}
          className={field}
        />
        {err("email")}
      </div>
      <div>
        <label htmlFor="ref-notes" className="text-sm font-medium">
          Do que você gosta e do que não gosta?
        </label>
        <textarea
          id="ref-notes"
          name="notes"
          rows={3}
          maxLength={600}
          defaultValue={v.notes}
          placeholder="Ex.: prefiro peixe e frango, não gosto de quiabo, pouco sal…"
          className="border-sand-200 bg-paper w-full rounded-(--radius-control) border px-4 py-3"
        />
      </div>
      <div>
        <label htmlFor="ref-restr" className="text-sm font-medium">
          Alergias ou restrições{" "}
          <span className="text-ink-600">(opcional)</span>
        </label>
        <textarea
          id="ref-restr"
          name="restrictions"
          rows={2}
          maxLength={600}
          defaultValue={v.restrictions}
          placeholder="Ex.: sem lactose, sem glúten…"
          className="border-sand-200 bg-paper w-full rounded-(--radius-control) border px-4 py-3"
        />
        <label className="text-ink-600 mt-2 flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="healthConsent"
            className="mt-0.5 size-5 shrink-0"
          />
          <span>{MEAL_HEALTH_CONSENT_TEXT}</span>
        </label>
        {err("healthConsent")}
      </div>
      {state.status === "error" && !state.fieldErrors && (
        <p role="alert" className="text-terracotta-500 text-sm">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="bg-forest-900 text-cream-50 hover:bg-forest-700 min-h-12 rounded-full px-7 font-semibold disabled:opacity-60"
      >
        {pending ? "Enviando…" : "Pedir meu cardápio"}
      </button>
      <p className="text-ink-600 -mt-2 text-xs">
        Nada é cobrado agora. O valor é confirmado quando você aprovar o
        cardápio.
      </p>
    </form>
  );
}

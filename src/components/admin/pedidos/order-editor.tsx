"use client";

import { useActionState } from "react";
import { updateOrderRequest } from "@/modules/pedidos/actions";
import { ORDER_STATUS } from "@/modules/pedidos/schemas";
import type { FormState } from "@/modules/conta/schemas";

const IDLE: FormState = { status: "idle" };

/** Andamento e anotação interna de um pedido do site. */
export function OrderRequestEditor({
  id,
  status,
  staffNotes,
}: {
  id: string;
  status: string;
  staffNotes: string | null;
}) {
  const [state, action, pending] = useActionState(updateOrderRequest, IDLE);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={id} />
      <label className="text-ink-600 text-xs font-medium" htmlFor={`ost-${id}`}>
        Andamento
      </label>
      <select
        id={`ost-${id}`}
        name="status"
        defaultValue={status}
        className="border-sand-200 bg-paper min-h-11 rounded-(--radius-control) border px-3"
      >
        {ORDER_STATUS.map((s) => (
          <option key={s.code} value={s.code}>
            {s.label}
          </option>
        ))}
      </select>
      <label className="text-ink-600 text-xs font-medium" htmlFor={`ont-${id}`}>
        Anotação da equipe
      </label>
      <textarea
        id={`ont-${id}`}
        name="staffNotes"
        rows={2}
        maxLength={2000}
        defaultValue={staffNotes ?? ""}
        className="border-sand-200 bg-paper rounded-(--radius-control) border px-3 py-2 text-sm"
      />
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="bg-forest-900 text-cream-50 min-h-11 rounded-(--radius-control) px-4 text-sm font-medium disabled:opacity-60"
        >
          {pending ? "Salvando…" : "Salvar"}
        </button>
        {state.status !== "idle" && state.message && (
          <span
            role="status"
            className={
              state.status === "error"
                ? "text-terracotta-500 text-sm"
                : "text-leaf-700 text-sm"
            }
          >
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}

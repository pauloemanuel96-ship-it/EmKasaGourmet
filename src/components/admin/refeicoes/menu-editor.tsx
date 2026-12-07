"use client";

import { useActionState, useState } from "react";
import type { FormState } from "@/modules/conta/schemas";
import { saveMealMenu, updateMealPlan } from "@/modules/refeicoes/actions";
import {
  DEFAULT_GROUPS,
  MEAL_STATUS,
  groupLimit,
  type MenuGroup,
} from "@/modules/refeicoes/schemas";

const IDLE: FormState = { status: "idle" };
const input =
  "border-sand-200 bg-paper min-h-10 rounded-(--radius-control) border px-3";

type Draft = { label: string; per10: number; options: string };

/** A equipe monta os grupos do cardápio e envia para a cliente (D-064). */
export function MealMenuEditor({
  id,
  quantity,
  menu,
  locked,
}: {
  id: string;
  quantity: number;
  menu: MenuGroup[] | null;
  locked: boolean;
}) {
  const [groups, setGroups] = useState<Draft[]>(
    (menu ?? DEFAULT_GROUPS).map((g) => ({
      label: g.label,
      per10: g.per10,
      options: g.options.join("\n"),
    })),
  );
  const [state, action, pending] = useActionState(saveMealMenu, IDLE);
  const set = (i: number, next: Partial<Draft>) =>
    setGroups((all) => all.map((g, j) => (j === i ? { ...g, ...next } : g)));

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="menu" value={JSON.stringify(groups)} />
      <div className="grid gap-3 md:grid-cols-3">
        {groups.map((g, i) => (
          <fieldset
            key={i}
            disabled={locked}
            className="border-sand-200 flex flex-col gap-2 rounded-(--radius-control) border p-3"
          >
            <div className="flex gap-2">
              <input
                aria-label="Nome do grupo"
                value={g.label}
                onChange={(e) => set(i, { label: e.target.value })}
                className={`${input} min-w-0 flex-1 font-medium`}
              />
              {groups.length > 1 && (
                <button
                  type="button"
                  aria-label={`Tirar o grupo ${g.label}`}
                  onClick={() =>
                    setGroups((all) => all.filter((_, j) => j !== i))
                  }
                  className="text-terracotta-500 px-2"
                >
                  ×
                </button>
              )}
            </div>
            <label className="text-ink-600 flex items-center gap-2 text-xs">
              Opções a cada 10
              <input
                type="number"
                min={1}
                max={10}
                value={g.per10}
                onChange={(e) => set(i, { per10: Number(e.target.value) || 1 })}
                className={`${input} w-16`}
              />
              <span>(neste pedido: até {groupLimit(g, quantity)})</span>
            </label>
            <textarea
              aria-label={`Opções de ${g.label}, uma por linha`}
              rows={5}
              value={g.options}
              onChange={(e) => set(i, { options: e.target.value })}
              placeholder="Uma opção por linha"
              className="border-sand-200 bg-paper rounded-(--radius-control) border px-3 py-2 text-sm"
            />
          </fieldset>
        ))}
      </div>
      {!locked && (
        <div className="flex flex-wrap items-center gap-3">
          {groups.length < 8 && (
            <button
              type="button"
              onClick={() =>
                setGroups((all) => [
                  ...all,
                  { label: "", per10: 2, options: "" },
                ])
              }
              className="border-sand-200 min-h-10 rounded-full border px-4 text-sm"
            >
              + Grupo
            </button>
          )}
          <button
            type="submit"
            name="send"
            value="0"
            disabled={pending}
            className="border-forest-900 text-forest-900 min-h-10 rounded-full border px-4 text-sm font-medium"
          >
            Salvar rascunho
          </button>
          <button
            type="submit"
            name="send"
            value="1"
            disabled={pending}
            className="bg-forest-900 text-cream-50 min-h-10 rounded-full px-5 text-sm font-semibold"
          >
            Enviar para a cliente aprovar
          </button>
          {state.status !== "idle" && (
            <p
              role="status"
              className={`text-sm ${state.status === "ok" ? "text-leaf-700" : "text-terracotta-500"}`}
            >
              {state.message}
            </p>
          )}
        </div>
      )}
    </form>
  );
}

export function MealStatusEditor({
  id,
  status,
  staffNotes,
}: {
  id: string;
  status: string;
  staffNotes: string | null;
}) {
  const [state, action, pending] = useActionState(updateMealPlan, IDLE);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={id} />
      <select
        name="status"
        aria-label="Andamento"
        defaultValue={status}
        className={input}
      >
        {MEAL_STATUS.map((s) => (
          <option key={s.code} value={s.code}>
            {s.label}
          </option>
        ))}
      </select>
      <textarea
        name="staffNotes"
        aria-label="Anotação da equipe"
        rows={2}
        maxLength={2000}
        defaultValue={staffNotes ?? ""}
        placeholder="Anotação da equipe"
        className="border-sand-200 bg-paper rounded-(--radius-control) border px-3 py-2 text-sm"
      />
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="bg-forest-900 text-cream-50 min-h-10 rounded-full px-4 text-sm font-medium"
        >
          Salvar
        </button>
        {state.status !== "idle" && (
          <span className="text-ink-600 text-sm">{state.message}</span>
        )}
      </div>
    </form>
  );
}

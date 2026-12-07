"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/modules/auth/staff";
import type { FormState } from "@/modules/conta/schemas";
import {
  MEAL_STATUS,
  checkSelection,
  mealRequestSchema,
  menuSchema,
  type MealPick,
  type MenuGroup,
} from "./schemas";

const FAIL = "Não conseguimos enviar agora. Tente de novo em instantes.";
const KNOWN =
  /de 5 em 5|autorização|e-mail|já recebemos|exatamente|no máximo|escolha uma opção|não está aguardando|não encontrado|monte as refeições/i;

export type MealRequestState =
  | { status: "idle" }
  | {
      status: "error";
      message: string;
      fieldErrors?: Record<string, string[]>;
      values?: Record<string, string>;
    }
  | { status: "ok"; code: string; token: string };

/** Pedido de Refeições da Chef pelo site (D-064). */
export async function requestMealPlan(
  _prev: MealRequestState,
  form: FormData,
): Promise<MealRequestState> {
  if (String(form.get("website") ?? "") !== "") {
    return { status: "error", message: FAIL };
  }
  const values = Object.fromEntries(
    ["quantity", "name", "phone", "email", "notes", "restrictions"].map((k) => [
      k,
      String(form.get(k) ?? ""),
    ]),
  );
  const parsed = mealRequestSchema.safeParse({
    ...values,
    healthConsent: form.get("healthConsent") === "on",
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const i of parsed.error.issues)
      (fieldErrors[String(i.path[0] ?? "form")] ??= []).push(i.message);
    return {
      status: "error",
      message: "Revise os campos destacados.",
      fieldErrors,
      values,
    };
  }
  const d = parsed.data;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("request_meal_plan", {
      p_quantity: d.quantity,
      p_notes: d.notes ?? "",
      p_restrictions: d.restrictions ?? "",
      p_health_consent: d.healthConsent,
      p_name: d.name,
      p_phone: d.phone,
      p_email: d.email ?? "",
    });
    if (error || !data) {
      const known = error && KNOWN.test(error.message);
      if (!known) console.error("[refeicoes] pedido falhou:", error?.message);
      return {
        status: "error",
        message: known ? error.message : FAIL,
        values,
      };
    }
    const r = data as { code: string; token: string };
    return { status: "ok", code: r.code, token: r.token };
  } catch (e) {
    console.error("[refeicoes] pedido falhou:", e);
    return { status: "error", message: FAIL, values };
  }
}

/** Painel: grava o cardápio montado e (opcional) envia para a cliente. */
export async function saveMealMenu(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const gate = await requireStaff(["owner", "admin"]);
  if (!gate.allowed) return { status: "error", message: "Sem acesso." };
  const id = String(form.get("id") ?? "");
  let raw: unknown = [];
  try {
    raw = JSON.parse(String(form.get("menu") ?? "[]"));
  } catch {
    raw = [];
  }
  const parsed = menuSchema.safeParse(raw);
  if (!parsed.success || !/^[0-9a-f-]{36}$/i.test(id)) {
    return {
      status: "error",
      message: parsed.success
        ? "Pedido inválido."
        : (parsed.error.issues[0]?.message ?? "Cardápio inválido."),
    };
  }
  const send = form.get("send") === "1";
  const supabase = await createClient();
  const { error } = await supabase
    .from("meal_plans")
    .update({
      menu: parsed.data,
      ...(send ? { status: "enviado", sent_at: new Date().toISOString() } : {}),
    })
    .eq("id", id);
  if (error) {
    console.error("[refeicoes] cardápio falhou:", error.message);
    return { status: "error", message: "Não foi possível salvar." };
  }
  refresh();
  return {
    status: "ok",
    message: send
      ? "Cardápio enviado. Mande o link para a cliente."
      : "Cardápio salvo.",
  };
}

/** Painel: andamento e anotação interna. */
export async function updateMealPlan(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const gate = await requireStaff(["owner", "admin"]);
  if (!gate.allowed) return { status: "error", message: "Sem acesso." };
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  const staffNotes = String(form.get("staffNotes") ?? "")
    .trim()
    .slice(0, 2000);
  if (
    !/^[0-9a-f-]{36}$/i.test(id) ||
    !MEAL_STATUS.some((s) => s.code === status)
  ) {
    return { status: "error", message: "Dados inválidos." };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("meal_plans")
    .update({ status, staff_notes: staffNotes || null })
    .eq("id", id);
  if (error) return { status: "error", message: "Não foi possível salvar." };
  refresh();
  return { status: "ok", message: "Salvo." };
}

export type ApproveState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "ok"; totalCents: number };

/** Cliente aprova as refeições montadas (pelo link). */
export async function approveMealPlan(
  token: string,
  menu: MenuGroup[],
  quantity: number,
  meals: MealPick[],
): Promise<ApproveState> {
  const problem = checkSelection(menu, quantity, meals);
  if (problem) return { status: "error", message: problem };
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("approve_meal_plan", {
      p_token: token,
      p_selection: meals.filter((m) => m.qty > 0),
    });
    if (error || !data) {
      const known = error && KNOWN.test(error.message);
      if (!known)
        console.error("[refeicoes] aprovação falhou:", error?.message);
      return { status: "error", message: known ? error.message : FAIL };
    }
    return {
      status: "ok",
      totalCents: (data as { total_cents: number }).total_cents,
    };
  } catch (e) {
    console.error("[refeicoes] aprovação falhou:", e);
    return { status: "error", message: FAIL };
  }
}

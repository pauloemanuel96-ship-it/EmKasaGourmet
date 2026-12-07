import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { MealPick, MenuGroup } from "./schemas";

export type MealPlanRow = {
  id: string;
  code: string;
  token: string;
  status: string;
  quantity: number;
  price_cents_per_meal: number;
  menu: MenuGroup[] | null;
  selection: MealPick[] | null;
  notes: string | null;
  restrictions: string | null;
  name: string;
  phone: string;
  email: string | null;
  staff_notes: string | null;
  created_at: string;
  approved_at: string | null;
};

export type MealPlanView = {
  code: string;
  status: string;
  quantity: number;
  price_cents_per_meal: number;
  menu: MenuGroup[] | null;
  selection: MealPick[] | null;
  name: string;
  approved_at: string | null;
};

/** Painel: todos os pedidos (o banco só entrega para owner e admin). */
export async function listMealPlans(): Promise<MealPlanRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("meal_plans")
    .select(
      "id, code, token, status, quantity, price_cents_per_meal, menu, selection, notes, restrictions, name, phone, email, staff_notes, created_at, approved_at",
    )
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) {
    console.error("[refeicoes] lista falhou:", error.message);
    return [];
  }
  return data as MealPlanRow[];
}

/** Link direto da cliente. */
export async function getMealPlanByToken(
  token: string,
): Promise<MealPlanView | null> {
  if (!/^[0-9a-f-]{36}$/i.test(token)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_meal_plan", {
    p_token: token,
  });
  if (error) {
    console.error("[refeicoes] link falhou:", error.message);
    return null;
  }
  return (data as MealPlanView | null) ?? null;
}

/** Minha Casa: pedidos da pessoa logada (o RLS filtra). */
export async function myMealPlans(): Promise<
  Pick<MealPlanRow, "code" | "token" | "status" | "quantity" | "created_at">[]
> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return [];
  const { data, error } = await supabase
    .from("meal_plans")
    .select("code, token, status, quantity, created_at")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false })
    .limit(10);
  if (error) return [];
  return data;
}

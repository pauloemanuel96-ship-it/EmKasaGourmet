import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { OrderItem } from "./summary";

export type OrderRequestRow = {
  id: string;
  code: string;
  status: string;
  items: OrderItem[];
  subtotal_cents: number;
  discount_cents: number;
  has_pending: boolean;
  fulfillment: "entrega" | "retirada";
  neighborhood: string | null;
  desired_date: string | null;
  notes: string | null;
  name: string;
  phone: string;
  email: string | null;
  staff_notes: string | null;
  created_at: string;
};

/** Pedidos enviados pelo carrinho, para o painel (o banco confere o acesso). */
export async function listOrderRequests(): Promise<OrderRequestRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("order_requests")
    .select(
      "id, code, status, items, subtotal_cents, discount_cents, has_pending, fulfillment, neighborhood, desired_date, notes, name, phone, email, staff_notes, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) {
    console.error("[pedidos] lista falhou:", error.message);
    return [];
  }
  return data as OrderRequestRow[];
}

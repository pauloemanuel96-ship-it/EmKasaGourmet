"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { COURSES, productBySlug } from "@/demo/data";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/modules/auth/staff";
import { getStoreCatalog } from "@/modules/catalogo/store";
import { sendToChamaeFecha } from "@/modules/chamaefecha/client";
import type { FormState } from "@/modules/conta/schemas";
import { orderUpdateSchema, sendOrderSchema } from "./schemas";
import { buildOrder, whatsappSummary } from "./summary";

export type SendOrderState =
  | { status: "idle" }
  | {
      status: "error";
      message: string;
      fieldErrors?: Record<string, string[]>;
      /** O que a pessoa digitou, para não precisar digitar de novo. */
      values?: Record<string, string>;
    }
  | { status: "ok"; code: string; summary: string };

const FAIL = "Não conseguimos enviar agora. Tente de novo em instantes.";

/**
 * Envia o carrinho como pedido para a Emkasa (D-059). Preços e nomes vêm do
 * catálogo do servidor; o banco confere de novo e devolve o código.
 */
export async function sendOrder(
  _prev: SendOrderState,
  form: FormData,
): Promise<SendOrderState> {
  // Campo-isca: gente não vê nem preenche; robô preenche.
  if (String(form.get("website") ?? "") !== "") {
    return { status: "error", message: FAIL };
  }
  const values = Object.fromEntries(
    [
      "name",
      "phone",
      "email",
      "fulfillment",
      "neighborhood",
      "desiredDate",
      "notes",
    ].map((k) => [k, String(form.get(k) ?? "")]),
  );
  let cart: unknown = [];
  try {
    cart = JSON.parse(String(form.get("cart") ?? "[]"));
  } catch {
    cart = [];
  }
  const parsed = sendOrderSchema.safeParse({
    items: cart,
    name: String(form.get("name") ?? ""),
    phone: String(form.get("phone") ?? ""),
    email: String(form.get("email") ?? ""),
    fulfillment: String(form.get("fulfillment") ?? ""),
    neighborhood: String(form.get("neighborhood") ?? ""),
    desiredDate: String(form.get("desiredDate") ?? ""),
    notes: String(form.get("notes") ?? ""),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      (fieldErrors[String(issue.path[0] ?? "form")] ??= []).push(issue.message);
    }
    return {
      status: "error",
      message: fieldErrors.items?.[0] ?? "Revise os campos destacados.",
      fieldErrors,
      values,
    };
  }
  const d = parsed.data;

  const catalog = await getStoreCatalog();
  const bySlug = new Map(catalog.products.map((p) => [p.slug, p]));
  const order = buildOrder(d.items, (slug) => {
    const p = bySlug.get(slug);
    if (p) return p;
    const course = slug.startsWith("curso-")
      ? COURSES.find((c) => `curso-${c.slug}` === slug)
      : undefined;
    if (course) {
      return {
        name: `Curso: ${course.title}`,
        unitLabel: course.format,
        priceCents: null,
        isDemo: false,
        comingSoon: false,
      };
    }
    const demo = productBySlug(slug);
    return demo
      ? {
          name: demo.name,
          unitLabel: demo.unitLabel,
          priceCents: null,
          isDemo: true,
          comingSoon: false,
        }
      : null;
  });

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("send_order", {
      p_items: order.items,
      p_subtotal_cents: order.subtotalCents,
      p_discount_cents: order.discountCents,
      p_has_pending: order.hasPending,
      p_fulfillment: d.fulfillment,
      p_neighborhood: d.neighborhood ?? "",
      p_desired_date: d.desiredDate,
      p_notes: d.notes ?? "",
      p_name: d.name,
      p_phone: d.phone,
      p_email: d.email ?? "",
    });
    if (error || !data) {
      const known =
        error &&
        /carrinho|bairro|hoje ou depois|já recebemos|e-mail/i.test(
          error.message,
        );
      if (!known) console.error("[pedidos] envio falhou:", error?.message);
      return {
        status: "error",
        message: known ? error.message : FAIL,
        values,
      };
    }
    const code = String((data as { code: string }).code);
    // Depois da resposta: quem compra não espera por isto.
    after(() =>
      sendToChamaeFecha({
        code,
        items: order.items,
        discountCents: order.discountCents,
        fulfillment: d.fulfillment,
        neighborhood: d.neighborhood,
        desiredDate: d.desiredDate,
        notes: d.notes,
        name: d.name,
        phone: d.phone,
      }),
    );
    return {
      status: "ok",
      code,
      summary: whatsappSummary({
        code,
        name: d.name,
        items: order.items,
        subtotalCents: order.subtotalCents,
        discountCents: order.discountCents,
        hasPending: order.hasPending,
        fulfillment: d.fulfillment,
        neighborhood: d.neighborhood,
        desiredDate: d.desiredDate,
        notes: d.notes,
      }),
    };
  } catch (e) {
    console.error("[pedidos] envio falhou:", e);
    return { status: "error", message: FAIL, values };
  }
}

/** Painel: muda o andamento e a anotação interna de um pedido. */
export async function updateOrderRequest(
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const gate = await requireStaff(["owner", "admin"]);
  if (!gate.allowed) return { status: "error", message: "Sem acesso." };
  const parsed = orderUpdateSchema.safeParse({
    id: String(form.get("id") ?? ""),
    status: String(form.get("status") ?? ""),
    staffNotes: String(form.get("staffNotes") ?? ""),
  });
  if (!parsed.success) return { status: "error", message: "Dados inválidos." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("order_requests")
    .update({
      status: parsed.data.status,
      staff_notes: parsed.data.staffNotes,
    })
    .eq("id", parsed.data.id);
  if (error) {
    console.error("[pedidos] atualização falhou:", error.message);
    return { status: "error", message: "Não foi possível salvar." };
  }
  refresh();
  return { status: "ok", message: "Salvo." };
}

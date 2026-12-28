"use server";

import { requireStaff } from "@/modules/auth/staff";
import { getStoreCatalog } from "@/modules/catalogo/store";
import type { FormState } from "@/modules/catalogo/types";
import { listOrderRequests } from "@/modules/pedidos/queries";
import { explain, isConnected, sendToChamaeFecha, syncCatalog } from "./client";

/** Painel: manda o catálogo e as listas novas que ainda não chegaram lá. */
export async function syncChamaeFecha(): Promise<FormState> {
  const gate = await requireStaff(["owner", "admin"]);
  if (!gate.allowed) return { status: "error", message: "Sem acesso." };
  if (!isConnected())
    return { status: "error", message: "Falta colocar a chave na hospedagem." };

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
  }).format(new Date());
  try {
    const catalog = await getStoreCatalog();
    // Se o banco falhar, a loja cai na lista de reserva. Nesse caso nada é
    // desligado lá, para uma falha passageira não esvaziar o cardápio.
    const r = await syncCatalog(
      catalog.products,
      today,
      catalog.source === "banco",
    );

    const pending = (await listOrderRequests())
      .filter((o) => o.status === "novo")
      .slice(0, 30);
    let failed = 0;
    for (const o of pending) {
      const ok = await sendToChamaeFecha({
        code: o.code,
        items: o.items,
        discountCents: o.discount_cents,
        fulfillment: o.fulfillment,
        neighborhood: o.neighborhood,
        desiredDate: o.desired_date,
        notes: o.notes,
        name: o.name,
        phone: o.phone,
      });
      if (!ok) failed++;
    }
    return {
      status: failed ? "error" : "ok",
      message: [
        `${r.active} produtos à venda no Chama e Fecha${r.noPrice ? `, ${r.noPrice} sem preço` : ""}.`,
        failed ? `${failed} listas não foram enviadas. Tente de novo.` : "",
      ]
        .filter(Boolean)
        .join(" "),
    };
  } catch (e) {
    console.error("[chamaefecha] sincronização falhou:", e);
    return { status: "error", message: explain(e) };
  }
}

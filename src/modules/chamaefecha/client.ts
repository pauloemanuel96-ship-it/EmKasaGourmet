import "server-only";
import {
  toCatalog,
  toDisable,
  toOrder,
  type CatalogItem,
  type SiteOrder,
} from "./mapping";
import type { StoreProduct } from "@/modules/catalogo/store-types";

/**
 * Ligação com o Chama e Fecha (atendimento e pedidos no WhatsApp). A chave
 * fica só no servidor. Sem chave, o site funciona como antes.
 */
const BASE = (
  process.env.CHAMAEFECHA_URL ?? "https://chamaefecha.converseai.tech"
).replace(/\/+$/, "");

const key = () => process.env.CHAMAEFECHA_API_KEY?.trim() || null;
export const isConnected = () => key() !== null;

class ApiFailure extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function call<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const token = key();
  if (!token) throw new ApiFailure(0, "sem chave");
  if (!BASE.startsWith("https://"))
    throw new ApiFailure(0, "endereço inválido");
  const res = await fetch(`${BASE}/api/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  const json = (await res.json().catch(() => null)) as {
    data?: T;
    error?: { message?: string };
  } | null;
  if (!res.ok || !json) {
    throw new ApiFailure(res.status, json?.error?.message ?? "sem resposta");
  }
  return json.data as T;
}

/**
 * Manda a lista enviada no site. O mesmo código nunca vira dois pedidos lá, e
 * a falha não atrapalha o cliente: a lista já está salva no painel.
 */
export async function sendToChamaeFecha(order: SiteOrder): Promise<boolean> {
  if (!isConnected()) return false;
  try {
    try {
      await call("POST", "/orders", toOrder(order));
    } catch (e) {
      // Item ainda não sincronizado lá: manda pelo nome.
      if (!(e instanceof ApiFailure) || e.status !== 400) throw e;
      await call("POST", "/orders", toOrder(order, false));
    }
    return true;
  } catch (e) {
    console.error(
      "[chamaefecha] pedido não foi enviado:",
      order.code,
      e instanceof Error ? e.message : e,
    );
    return false;
  }
}

/** Manda o catálogo inteiro e, se pedido, desliga lá o que saiu daqui. */
export async function syncCatalog(
  products: StoreProduct[],
  today: string,
  disableMissing: boolean,
) {
  const items = toCatalog(products, today);
  const remote = disableMissing
    ? await call<{ external_id: string | null; active: boolean }[]>(
        "GET",
        "/catalog",
      )
    : [];
  const all: (CatalogItem | { external_id: string; active: boolean })[] = [
    ...items,
    ...toDisable(remote, items),
  ];
  for (let i = 0; i < all.length; i += 200) {
    await call("PUT", "/catalog", { items: all.slice(i, i + 200) });
  }
  return {
    active: items.filter((i) => i.active).length,
    noPrice: items.filter((i) => i.active && i.price === null).length,
  };
}

/** Motivo em português para o painel, sem detalhe técnico. */
export function explain(e: unknown): string {
  const status = e instanceof ApiFailure ? e.status : -1;
  if (status === 401)
    return "O Chama e Fecha recusou a chave. Crie outra e troque na hospedagem.";
  if (status === 403)
    return "A chave não tem todas as permissões. Marque catálogo e pedidos, leitura e escrita.";
  return "O Chama e Fecha não respondeu. Tente de novo em instantes.";
}

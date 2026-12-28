import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { SEED_SECTIONS, demoCatalog } from "@/demo/store-catalog";
import {
  toCatalog,
  toDisable,
  toOrder,
  type SiteOrder,
} from "@/modules/chamaefecha/mapping";
import { withHorta } from "@/modules/horta/catalog";
import { withNatal } from "@/modules/natal/catalog";

const products = withNatal(withHorta(demoCatalog(SEED_SECTIONS))).products;
const order: SiteOrder = {
  code: "EMK-3F9A1C",
  items: [
    {
      slug: "natal-pudim",
      name: "Pudim",
      unit: "Unidade",
      quantity: 2,
      price_cents: null,
    },
    {
      slug: "bolo",
      name: "Bolo",
      unit: "1 kg",
      quantity: 1,
      price_cents: 5990,
    },
  ],
  discountCents: 300,
  fulfillment: "entrega",
  neighborhood: "Atalaia",
  desiredDate: "2026-12-30",
  notes: "Portão azul",
  name: "Rita",
  phone: "79999990000",
};

describe("catálogo para o Chama e Fecha", () => {
  it("nunca manda demonstração e desliga o que não dá para pedir", () => {
    const items = toCatalog(products, "2026-12-20");
    const demo = products.filter((p) => p.isDemo).map((p) => `site:${p.slug}`);
    expect(demo.length).toBeGreaterThan(0);
    expect(items.some((i) => demo.includes(i.external_id))).toBe(false);
    for (const p of products.filter((x) => x.comingSoon && !x.isDemo)) {
      expect(
        items.find((i) => i.external_id === `site:${p.slug}`),
      ).toMatchObject({ active: false, price: null });
    }
  });
  it("Natal sai do ar no dia seguinte ao prazo", () => {
    const on = (d: string) =>
      toCatalog(products, d).filter(
        (i) => i.active && i.external_id.startsWith("site:natal-"),
      ).length;
    expect(on("2026-12-23")).toBeGreaterThan(10);
    expect(on("2026-12-24")).toBe(0);
  });
  it("preço em reais; sem preço vai vazio; alergênico fica com a equipe", () => {
    const items = toCatalog(products, "2026-12-20");
    expect(
      items.find((i) => i.external_id === "site:natal-combo-bacalhau")?.price,
    ).toBe(840);
    expect(items.every((i) => i.price === null || i.price > 0)).toBe(true);
    expect(items.every((i) => i.description.includes("alergênicos"))).toBe(
      true,
    );
  });
  it("só desliga lá o que veio do site e sumiu", () => {
    const items = toCatalog(products, "2026-12-20").slice(0, 1);
    expect(
      toDisable(
        [
          { external_id: items[0].external_id, active: true },
          { external_id: "site:saiu", active: true },
          { external_id: "site:ja-desligado", active: false },
          { external_id: "outro", active: true },
          { external_id: null, active: true },
        ],
        items,
      ),
    ).toEqual([{ external_id: "site:saiu", active: false }]);
  });
});

describe("lista do site vira solicitação", () => {
  it("vai para confirmar, com telefone internacional e preço pendente", () => {
    expect(toOrder(order)).toMatchObject({
      external_id: "EMK-3F9A1C",
      confirmed: false,
      phone: "+5579999990000",
      delivery: true,
      address: "Atalaia, Aracaju (confirmar endereço)",
      discount: 3,
      note: "Site: EMK-3F9A1C. Para o dia 30/12/2026. Portão azul",
      items: [
        { external_id: "site:natal-pudim", qty: 2, price_pending: true },
        { external_id: "site:bolo", unit_price: 59.9 },
      ],
    });
    expect(toOrder({ ...order, phone: "5579999990000" }).phone).toBe(
      "+5579999990000",
    );
    expect(toOrder(order, false).items[0]).not.toHaveProperty("external_id");
  });
});

describe("envio", () => {
  const fetchMock = vi.fn();
  const load = async () => {
    vi.resetModules();
    return import("@/modules/chamaefecha/client");
  };
  const res = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status });
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock.mockReset());
    vi.stubEnv("CHAMAEFECHA_API_KEY", "chave-de-teste");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("sem chave não chama ninguém", async () => {
    vi.stubEnv("CHAMAEFECHA_API_KEY", "");
    expect(await (await load()).sendToChamaeFecha(order)).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("item desconhecido lá: tenta de novo só com o nome", async () => {
    fetchMock
      .mockResolvedValueOnce(res(400, { error: { message: "Item not found" } }))
      .mockResolvedValueOnce(res(201, { data: {} }));
    expect(await (await load()).sendToChamaeFecha(order)).toBe(true);
    expect(fetchMock.mock.calls[1][1].body).not.toContain("site:");
  });
  it("queda do outro lado nunca vira erro para o cliente", async () => {
    fetchMock.mockRejectedValue(new Error("rede"));
    expect(await (await load()).sendToChamaeFecha(order)).toBe(false);
  });
  it("catálogo de reserva não desliga nada lá", async () => {
    fetchMock.mockImplementation(async () => res(200, { data: [] }));
    await (await load()).syncCatalog(products, "2026-12-20", false);
    expect(fetchMock.mock.calls.every((c) => c[1].method === "PUT")).toBe(true);
  });
});

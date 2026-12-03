import { describe, expect, it } from "vitest";
import { sendOrderSchema } from "@/modules/pedidos/schemas";
import { buildOrder, whatsappSummary } from "@/modules/pedidos/summary";

const catalog: Record<
  string,
  {
    name: string;
    unitLabel: string;
    priceCents: number | null;
    isDemo: boolean;
    comingSoon: boolean;
  }
> = {
  "natal-farofa-natalina": {
    name: "Farofa Natalina",
    unitLabel: "Travessa para 6 pessoas",
    priceCents: 8500,
    isDemo: false,
    comingSoon: false,
  },
  "natal-farofa-nutritiva": {
    name: "Farofa Nutritiva da Ângela",
    unitLabel: "Travessa para 6 pessoas",
    priceCents: 9000,
    isDemo: false,
    comingSoon: false,
  },
  "natal-pudim": {
    name: "Pudim de Leite Condensado",
    unitLabel: "Unidade",
    priceCents: null,
    isDemo: false,
    comingSoon: false,
  },
  "lasanha-vegana": {
    name: "Lasanha [DEMO]",
    unitLabel: "Unidade",
    priceCents: 3290,
    isDemo: true,
    comingSoon: false,
  },
};
const find = (s: string) => catalog[s] ?? null;

describe("pedido do carrinho", () => {
  it("usa o preço do servidor, junta repetidos e põe demo e sem preço como a confirmar", () => {
    const o = buildOrder(
      [
        { slug: "natal-farofa-natalina", quantity: 1 },
        { slug: "natal-farofa-natalina", quantity: 1 },
        { slug: "lasanha-vegana", quantity: 1 },
        { slug: "desconhecido", quantity: 1 },
      ],
      find,
    );
    expect(
      o.items.find((i) => i.slug === "natal-farofa-natalina"),
    ).toMatchObject({ quantity: 2, price_cents: 8500 });
    expect(
      o.items.find((i) => i.slug === "lasanha-vegana")?.price_cents,
    ).toBeNull();
    expect(o.items.find((i) => i.slug === "desconhecido")?.name).toBe(
      "desconhecido",
    );
    expect(o.subtotalCents).toBe(17000);
    expect(o.hasPending).toBe(true);
  });

  it("aplica os 5% do monte seu combo com 3 pratos de Natal", () => {
    const o = buildOrder(
      [
        { slug: "natal-farofa-natalina", quantity: 1 },
        { slug: "natal-farofa-nutritiva", quantity: 1 },
        { slug: "natal-pudim", quantity: 1 },
      ],
      find,
    );
    expect(o.discountCents).toBe(Math.round(17500 * 0.05));
  });

  it("resumo do WhatsApp traz código, itens, entrega e nome", () => {
    const o = buildOrder([{ slug: "natal-pudim", quantity: 2 }], find);
    const t = whatsappSummary({
      ...o,
      code: "EMK-ABC123",
      name: "Ana",
      fulfillment: "entrega",
      neighborhood: "Jardins",
      desiredDate: "2026-12-24",
      notes: null,
    });
    expect(t).toContain("EMK-ABC123");
    expect(t).toContain("2x Pudim de Leite Condensado");
    expect(t).toContain("preço a confirmar");
    expect(t).toContain("Entrega no bairro Jardins");
    expect(t).toContain("24/12/2026");
    expect(t).toContain("Nome: Ana");
  });

  it("formulário exige bairro só na entrega e aceita telefone com máscara", () => {
    const base = {
      items: [{ slug: "a", quantity: 1 }],
      name: "Ana",
      phone: "(79) 99999-0000",
      email: "",
    };
    expect(
      sendOrderSchema.safeParse({ ...base, fulfillment: "entrega" }).success,
    ).toBe(false);
    const ok = sendOrderSchema.safeParse({ ...base, fulfillment: "retirada" });
    expect(ok.success && ok.data.phone).toBe("79999990000");
  });
});

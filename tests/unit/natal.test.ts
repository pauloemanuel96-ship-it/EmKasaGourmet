import { describe, expect, it } from "vitest";
import { withNatal, NATAL_PRODUCTS } from "@/modules/natal/catalog";
import { cartSnap } from "@/modules/natal/cart";
import { natalCombo } from "@/modules/natal/combo";
import { NATAL_ITEMS, natalItem, natalPairings } from "@/modules/natal/menu";

const line = (
  slug: string,
  priceCents: number,
  quantity = 1,
  pricePending = false,
) => ({
  slug,
  priceCents,
  quantity,
  pricePending,
});

describe("cardápio de Natal", () => {
  it("tem slugs únicos e sugestões válidas", () => {
    const slugs = NATAL_ITEMS.map((i) => i.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const i of NATAL_ITEMS) {
      expect(i.pairsWith.length).toBeGreaterThan(0);
      for (const s of i.pairsWith)
        expect(natalItem(s), `${i.slug} → ${s}`).not.toBeNull();
      expect(natalPairings(i.slug).some((p) => p.slug === i.slug)).toBe(false);
    }
  });

  it("respeita as regras do cardápio (sem camarão, porco, peixe de couro, macarrão com queijo)", () => {
    const banned =
      /camar[aã]o|su[ií]n|porco|bacon|pernil|tender|lombo su|presunto|panga|surubim|bagre|pintado|macarr[aã]o/i;
    for (const i of NATAL_ITEMS) {
      const text = [i.name, i.description, ...(i.includes ?? [])].join(" ");
      expect(text, i.slug).not.toMatch(banned);
    }
  });

  it("combos servem 4 pessoas e têm preço; os 4 combos informados estão lá", () => {
    const combos = NATAL_ITEMS.filter((i) => i.kind === "combo");
    expect(combos).toHaveLength(4);
    expect(natalItem("natal-combo-strogonoff")).toBeNull();
    expect(natalItem("natal-combo-vegetariano")).toBeNull();
    for (const c of combos) {
      expect(c.priceCents).not.toBeNull();
      expect(c.includes?.length).toBe(4);
    }
    expect(natalItem("natal-combo-bacalhau")?.priceCents).toBe(84000);
    expect(natalItem("natal-farofa-nutritiva")?.priceCents).toBe(7000);
    expect(natalItem("natal-farofa-natalina")?.size).toBe("Travessa para 10 pessoas");
    expect(natalItem("natal-frango-parmegiana")?.priceCents).toBe(20000);
    expect(natalItem("natal-quiche-verduras-castanha")?.priceCents).toBe(17000);
    expect(natalItem("natal-pudim")?.priceCents).toBeNull();
  });

  it("entra no catálogo sem duplicar", () => {
    const cat = withNatal({
      source: "demo",
      products: [NATAL_PRODUCTS[0]],
      sections: [],
      whatsapp: null,
    });
    expect(cat.products).toHaveLength(NATAL_PRODUCTS.length);
  });
});

describe("monte seu combo (5%)", () => {
  it("só ativa com 3 pratos individuais diferentes", () => {
    const two = natalCombo([
      line("natal-farofa-natalina", 8500, 3),
      line("natal-farofa-nutritiva", 9000),
    ]);
    expect(two).toMatchObject({
      count: 2,
      missing: 1,
      active: false,
      discountCents: 0,
    });

    const three = natalCombo([
      line("natal-farofa-natalina", 8500),
      line("natal-farofa-nutritiva", 9000, 2),
      line("natal-pudim", 0, 1, true),
    ]);
    expect(three.active).toBe(true);
    // 5% de (8500 + 18000); o pudim sem preço conta, mas não soma.
    expect(three.discountCents).toBe(Math.round(26500 * 0.05));
  });

  it("combos prontos e produtos fora do Natal não contam", () => {
    const r = natalCombo([
      line("natal-combo-frango-assado", 54000),
      line("natal-combo-tilapia", 58500),
      line("alface", 500),
      line("natal-farofa-natalina", 8500),
    ]);
    expect(r).toMatchObject({ count: 1, active: false, discountCents: 0 });
  });
});

describe("carrinho com preço pendente", () => {
  it("produto sem preço entra com o valor a confirmar", () => {
    const pudim = NATAL_PRODUCTS.find((p) => p.slug === "natal-pudim")!;
    expect(cartSnap(pudim)).toMatchObject({
      priceCents: 0,
      pricePending: true,
    });
    const combo = NATAL_PRODUCTS.find((p) => p.slug === "natal-combo-tilapia")!;
    expect(cartSnap(combo)).toMatchObject({ priceCents: 58500 });
    expect(cartSnap(combo).pricePending).toBeUndefined();
  });
});

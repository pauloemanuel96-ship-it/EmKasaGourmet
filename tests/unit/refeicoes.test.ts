import { describe, expect, it } from "vitest";
import {
  checkSelection,
  groupLimit,
  mealRequestSchema,
  menuSchema,
} from "@/modules/refeicoes/schemas";
import { flavorMenuOf } from "@/modules/sabores/menu-request";

const menu = [
  {
    key: "proteina",
    label: "Proteína",
    per10: 2,
    options: ["Frango", "Peixe", "Carne"],
  },
  { key: "carbo", label: "Carboidrato", per10: 1, options: ["Arroz", "Purê"] },
];

describe("Refeições da Chef (D-064)", () => {
  it("limite escala a cada 10", () => {
    expect(groupLimit({ per10: 2 }, 10)).toBe(2);
    expect(groupLimit({ per10: 2 }, 15)).toBe(3);
    expect(groupLimit({ per10: 4 }, 20)).toBe(8);
  });

  it("confere total, opção válida e limite", () => {
    expect(
      checkSelection(menu, 10, [
        { qty: 9, picks: { proteina: "Frango", carbo: "Arroz" } },
      ]),
    ).toMatch(/exatamente 10/);
    expect(
      checkSelection(menu, 10, [
        { qty: 10, picks: { proteina: "Frango", carbo: "" } },
      ]),
    ).toMatch(/carboidrato/);
    expect(
      checkSelection(menu, 10, [
        { qty: 5, picks: { proteina: "Frango", carbo: "Arroz" } },
        { qty: 5, picks: { proteina: "Peixe", carbo: "Purê" } },
      ]),
    ).toMatch(/no máximo 1/);
    expect(
      checkSelection(menu, 10, [
        { qty: 5, picks: { proteina: "Frango", carbo: "Arroz" } },
        { qty: 5, picks: { proteina: "Peixe", carbo: "Arroz" } },
      ]),
    ).toBeNull();
  });

  it("cardápio da equipe vira grupos com chave e opções sem repetição", () => {
    const r = menuSchema.parse([
      { label: "Proteína", per10: "3", options: "Frango\n\nFrango\nPeixe " },
      { label: "Proteína", per10: 1, options: "Ovo" },
    ]);
    expect(r[0]).toEqual({
      key: "proteina",
      label: "Proteína",
      per10: 3,
      options: ["Frango", "Peixe"],
    });
    expect(r[1].key).toBe("proteina_2");
    expect(
      menuSchema.safeParse([{ label: "Legumes", per10: 2, options: "" }])
        .success,
    ).toBe(false);
  });

  it("pedido: de 5 em 5 a partir de 10; restrição pede autorização", () => {
    const base = {
      name: "Ana",
      phone: "(79) 99999-0000",
      healthConsent: false,
    };
    expect(
      mealRequestSchema.safeParse({ ...base, quantity: "12" }).success,
    ).toBe(false);
    expect(
      mealRequestSchema.safeParse({ ...base, quantity: "15" }).success,
    ).toBe(true);
    expect(
      mealRequestSchema.safeParse({
        ...base,
        quantity: "10",
        restrictions: "sem glúten",
      }).success,
    ).toBe(false);
  });

  it("só salada no pote e blends veganos pedem o cardápio no WhatsApp (D-065)", () => {
    expect(flavorMenuOf("salada-no-pote")).toBe("saladas");
    expect(flavorMenuOf("blend-vegano")).toBe("blends");
    expect(flavorMenuOf("salada-margarita")).toBeNull();
    expect(flavorMenuOf("natal-salada-grao-de-bico")).toBeNull();
    expect(flavorMenuOf("almondegas")).toBeNull();
  });
});

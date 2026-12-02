import { describe, expect, it } from "vitest";
import { SEED_SECTIONS, demoCatalog } from "@/demo/store-catalog";
import { HORTA_PRODUCTS, withHorta } from "@/modules/horta/catalog";

describe("Horta e Naturais (D-056)", () => {
  it("tem os 32 itens do Paulo, com slugs únicos, sem preço inventado", () => {
    expect(HORTA_PRODUCTS).toHaveLength(32);
    const slugs = HORTA_PRODUCTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(32);
    for (const p of HORTA_PRODUCTS) {
      expect(p.priceCents).toBeNull();
      expect(p.isDemo).toBe(false);
      expect(p.allergensValidated).toBe(false);
      expect(p.slug).toMatch(/^horta-[a-z0-9-]+$/);
    }
    expect(slugs).toContain("horta-agua-de-coco");
    expect(slugs).toContain("horta-feijao-carioca");
  });

  it("cada categoria existe na estrutura da loja", () => {
    const horta = SEED_SECTIONS.find((s) => s.slug === "horta-e-naturais")!;
    const cats = new Set(horta.children.map((c) => c.slug));
    for (const p of HORTA_PRODUCTS) expect(cats.has(p.categorySlug)).toBe(true);
  });

  it("tira os itens fictícios de horta e mantém o resto da demonstração", () => {
    const before = demoCatalog(SEED_SECTIONS);
    const after = withHorta(before);
    expect(
      after.products.filter(
        (p) => p.isDemo && p.sectionSlug === "horta-e-naturais",
      ),
    ).toHaveLength(0);
    expect(after.products.filter((p) => p.comingSoon).length).toBe(
      before.products.filter((p) => p.comingSoon).length,
    );
    expect(
      after.products.filter((p) => p.sectionSlug === "horta-e-naturais"),
    ).toHaveLength(32);
  });
});

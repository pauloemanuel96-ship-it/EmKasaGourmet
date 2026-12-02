import { describe, expect, it } from "vitest";
import { as, createTestDb } from "./harness";

describe("Horta e Naturais: categorias do Paulo (D-056)", () => {
  it("renomeia as duas antigas, mantém o slug e cria as duas novas", async () => {
    const db = await createTestDb();
    const rows = await as(
      db,
      { anon: true },
      async () =>
        (
          await db.query<{ slug: string; name: string; root_slug: string }>(
            "select c.slug, c.name, v.root_slug from public.categories c join public.v_store_categories v using (slug) where v.root_slug = 'horta-e-naturais' and c.slug <> 'horta-e-naturais' order by c.sort_order",
          )
        ).rows,
    );
    expect(rows.map((r) => [r.slug, r.name])).toEqual([
      ["legumes-e-raizes", "Raízes, tubérculos e derivados"],
      ["verduras-e-folhas", "Verduras, legumes e temperos"],
      ["frutas", "Frutas"],
      ["frutas-e-produtos-especiais", "Frutas e produtos especiais"],
      ["graos-sementes-e-leguminosas", "Grãos, sementes e leguminosas"],
    ]);
  });
});

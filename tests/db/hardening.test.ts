import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { as, createTestDb } from "./harness";

let db: PGlite;
beforeAll(async () => {
  db = await createTestDb();
});

describe("endurecimento (auditoria 07/12/2026)", () => {
  it("visitante não escreve direto nas tabelas nem esvazia tabela", async () => {
    const anon = (sql: string) =>
      as(db, { anon: true }, async () => (await db.query(sql)).rows);
    await expect(anon("delete from public.audit_log")).rejects.toThrow(
      /permission/i,
    );
    await expect(
      anon("update public.settings set value = 'null'::jsonb"),
    ).rejects.toThrow(/permission/i);
    await expect(anon("truncate public.products")).rejects.toThrow(
      /permission/i,
    );
  });

  it("função de gatilho não é chamável pela API", async () => {
    await expect(
      as(db, { anon: true }, () =>
        db.query("select public.customers_fill_email()"),
      ),
    ).rejects.toThrow(/permission/i);
  });
});

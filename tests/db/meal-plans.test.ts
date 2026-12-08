import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { as, createTestDb, createUser } from "./harness";

const OWNER = "00000000-0000-0000-0000-0000000000a1";
const CLIENT = "00000000-0000-0000-0000-0000000000a2";
let db: PGlite;
type Who = { userId: string } | { anon: true };
const run = (who: Who, sql: string, params: unknown[] = []) =>
  as(db, who, async () => (await db.query(sql, params)).rows);

const request = (
  who: Who,
  qty = 10,
  phone = "79999990001",
  restr: string | null = null,
  consent = false,
) =>
  run(who, "select public.request_meal_plan($1, $2, $3, $4, $5, $6, $7) as r", [
    qty,
    "Gosto de peixe",
    restr,
    consent,
    "Ana Lima",
    phone,
    null,
  ]) as Promise<{ r: { code: string; token: string } }[]>;

const MENU = [
  {
    key: "proteina",
    label: "Proteína",
    per10: 2,
    options: ["Frango", "Peixe", "Carne"],
  },
  { key: "carbo", label: "Carboidrato", per10: 2, options: ["Arroz", "Purê"] },
];

beforeAll(async () => {
  db = await createTestDb();
  await createUser(db, OWNER, "owner");
  await createUser(db, CLIENT);
});

describe("Refeições da Chef (D-064)", () => {
  it("pedido só de 5 em 5, a partir de 10", async () => {
    await expect(request({ anon: true }, 12)).rejects.toThrow(/de 5 em 5/);
    await expect(request({ anon: true }, 5)).rejects.toThrow(/de 5 em 5/);
    const [{ r }] = await request({ anon: true }, 15);
    expect(r.code).toMatch(/^REF-/);
  });

  it("restrição exige autorização", async () => {
    await expect(
      request({ anon: true }, 10, "79999990002", "Sem lactose", false),
    ).rejects.toThrow(/autorização/);
    await request({ anon: true }, 10, "79999990002", "Sem lactose", true);
  });

  it("fluxo completo: equipe envia, cliente aprova pelo link dentro dos limites", async () => {
    const [{ r }] = await request({ userId: CLIENT }, 10, "79999990003");
    // a cliente vê o próprio pedido; visitante não lê a tabela
    // a cliente não lê a tabela; vê os seus pela função (sem anotação interna)
    expect(
      await run({ userId: CLIENT }, "select code from public.meal_plans"),
    ).toEqual([]);
    expect(
      await run({ userId: CLIENT }, "select code from public.my_meal_plans()"),
    ).toEqual([{ code: r.code }]);
    await expect(
      run({ anon: true }, "select * from public.my_meal_plans()"),
    ).rejects.toThrow(/permission/i);
    await expect(
      run({ anon: true }, "select * from public.meal_plans"),
    ).rejects.toThrow(/permission/i);

    // antes de enviar, não dá para aprovar
    await expect(
      run({ anon: true }, "select public.approve_meal_plan($1, $2::jsonb)", [
        r.token,
        "[]",
      ]),
    ).rejects.toThrow(/aguardando aprovação/);

    await run(
      { userId: OWNER },
      "update public.meal_plans set menu = $1::jsonb, status = 'enviado', sent_at = now() where code = $2",
      [JSON.stringify(MENU), r.code],
    );

    const view = (await run(
      { anon: true },
      "select public.get_meal_plan($1) as v",
      [r.token],
    )) as { v: { status: string; menu: unknown } }[];
    expect(view[0].v.status).toBe("enviado");

    const approve = (sel: unknown) =>
      run(
        { anon: true },
        "select public.approve_meal_plan($1, $2::jsonb) as a",
        [r.token, JSON.stringify(sel)],
      );

    await expect(
      approve([{ qty: 8, picks: { proteina: "Frango", carbo: "Arroz" } }]),
    ).rejects.toThrow(/exatamente 10/);
    await expect(
      approve([
        { qty: 4, picks: { proteina: "Frango", carbo: "Arroz" } },
        { qty: 3, picks: { proteina: "Peixe", carbo: "Arroz" } },
        { qty: 3, picks: { proteina: "Carne", carbo: "Purê" } },
      ]),
    ).rejects.toThrow(/no máximo 2 opções de Proteína/);
    await expect(
      approve([{ qty: 10, picks: { proteina: "Lagosta", carbo: "Arroz" } }]),
    ).rejects.toThrow(/Escolha uma opção de Proteína/);

    const ok = (await approve([
      { qty: 6, picks: { proteina: "Frango", carbo: "Arroz" } },
      { qty: 4, picks: { proteina: "Peixe", carbo: "Purê" } },
    ])) as { a: { total_cents: number } }[];
    expect(ok[0].a.total_cents).toBe(35000);

    const [row] = (await run(
      { userId: OWNER },
      "select status from public.meal_plans where code = $1",
      [r.code],
    )) as { status: string }[];
    expect(row.status).toBe("aprovado");
    // equipe não altera a escolha da cliente
    await expect(
      run(
        { userId: OWNER },
        "update public.meal_plans set selection = '[]' where code = $1",
        [r.code],
      ),
    ).rejects.toThrow(/permission/i);
  });

  it("limite escala com a quantidade (15 refeições, 2 a cada 10 → até 3)", async () => {
    const [{ r }] = await request({ anon: true }, 15, "79999990004");
    await run(
      { userId: OWNER },
      "update public.meal_plans set menu = $1::jsonb, status = 'enviado' where code = $2",
      [JSON.stringify(MENU), r.code],
    );
    const ok = await run(
      { anon: true },
      "select public.approve_meal_plan($1, $2::jsonb)",
      [
        r.token,
        JSON.stringify([
          { qty: 5, picks: { proteina: "Frango", carbo: "Arroz" } },
          { qty: 5, picks: { proteina: "Peixe", carbo: "Arroz" } },
          { qty: 5, picks: { proteina: "Carne", carbo: "Purê" } },
        ]),
      ],
    );
    expect(ok).toHaveLength(1);
  });
});

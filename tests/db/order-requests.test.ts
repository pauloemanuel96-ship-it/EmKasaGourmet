import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { as, createTestDb, createUser } from "./harness";

const OWNER = "00000000-0000-0000-0000-0000000000f1";
const OPER = "00000000-0000-0000-0000-0000000000f2";
const CLIENT = "00000000-0000-0000-0000-0000000000f3";
let db: PGlite;

type Who = { userId: string } | { anon: true };
const run = (who: Who, sql: string, params: unknown[] = []) =>
  as(db, who, async () => (await db.query(sql, params)).rows);

const ITEMS = [
  {
    slug: "natal-combo-strogonoff",
    name: "Strogonoff de Frango",
    unit: "Serve 6 pessoas",
    quantity: 1,
    price_cents: 45000,
  },
  {
    slug: "natal-pudim",
    name: "Pudim de Leite Condensado",
    unit: "Unidade",
    quantity: 2,
    price_cents: null,
  },
];

const send = (
  who: Who,
  over: Partial<{
    items: unknown;
    phone: string;
    fulfillment: string;
    hood: string | null;
    date: string | null;
  }> = {},
) =>
  run(
    who,
    `select public.send_order($1::jsonb, $2, $3, $4, $5, $6, $7::date, $8, $9, $10, $11) as r`,
    [
      JSON.stringify(over.items ?? ITEMS),
      45000,
      0,
      true,
      over.fulfillment ?? "entrega",
      over.hood === undefined ? "Jardins" : over.hood,
      over.date ?? null,
      "Entregar depois das 18h",
      "Ana Lima",
      over.phone ?? "(79) 99999-1111",
      null,
    ],
  );

beforeAll(async () => {
  db = await createTestDb();
  await createUser(db, OWNER, "owner");
  await createUser(db, OPER, "operacao");
  await createUser(db, CLIENT);
});

describe("Pedidos do site (D-059)", () => {
  it("visitante envia e recebe um código, mas não lê pedido nenhum", async () => {
    const [{ r }] = (await send({ anon: true })) as {
      r: { id: string; code: string };
    }[];
    expect(r.code).toMatch(/^EMK-[0-9A-F]{6}$/);
    await expect(
      run({ anon: true }, "select * from public.order_requests"),
    ).rejects.toThrow(/permission/i);
  });

  it("owner lê os pedidos; operação e cliente de outro pedido não veem", async () => {
    const own = await run(
      { userId: OWNER },
      "select code, phone, has_pending from public.order_requests",
    );
    expect(own.length).toBeGreaterThan(0);
    expect(own[0]).toMatchObject({ phone: "79999991111", has_pending: true });
    expect(
      await run({ userId: OPER }, "select * from public.order_requests"),
    ).toHaveLength(0);
    expect(
      await run({ userId: CLIENT }, "select * from public.order_requests"),
    ).toHaveLength(0);
  });

  it("cliente não lê a linha do pedido (anotação interna fica com a equipe)", async () => {
    await send({ userId: CLIENT }, { phone: "79911112222" });
    const mine = await run(
      { userId: CLIENT },
      "select phone from public.order_requests",
    );
    expect(mine).toEqual([]);
  });

  it("recusa carrinho vazio, item inválido, entrega sem bairro e data passada", async () => {
    await expect(send({ anon: true }, { items: [] })).rejects.toThrow(/vazio/i);
    await expect(
      send(
        { anon: true },
        { items: [{ slug: "x", name: "X", quantity: 500 }] },
      ),
    ).rejects.toThrow(/inválidos/i);
    await expect(send({ anon: true }, { hood: null })).rejects.toThrow(
      /bairro/i,
    );
    await expect(send({ anon: true }, { date: "2020-01-01" })).rejects.toThrow(
      /hoje ou depois/i,
    );
  });

  it("retirada não precisa de bairro", async () => {
    const [{ r }] = (await send(
      { anon: true },
      { fulfillment: "retirada", hood: null, phone: "79933334444" },
    )) as {
      r: { code: string };
    }[];
    expect(r.code).toMatch(/^EMK-/);
  });

  it("limita 5 pedidos novos por telefone", async () => {
    for (let i = 0; i < 5; i++)
      await send({ anon: true }, { phone: "79955556666" });
    await expect(
      send({ anon: true }, { phone: "79955556666" }),
    ).rejects.toThrow(/já recebemos/i);
  });

  it("equipe muda só o andamento e a anotação", async () => {
    const [{ id }] = (await run(
      { userId: OWNER },
      "select id from public.order_requests limit 1",
    )) as { id: string }[];
    await run(
      { userId: OWNER },
      "update public.order_requests set status = 'confirmado', staff_notes = 'ok' where id = $1",
      [id],
    );
    await expect(
      run(
        { userId: OWNER },
        "update public.order_requests set subtotal_cents = 1 where id = $1",
        [id],
      ),
    ).rejects.toThrow(/permission/i);
  });
});

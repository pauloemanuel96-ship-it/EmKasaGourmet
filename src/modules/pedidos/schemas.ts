import { z } from "zod";

export const ORDER_STATUS = [
  { code: "novo", label: "Novo" },
  { code: "em_conversa", label: "Em conversa" },
  { code: "confirmado", label: "Confirmado" },
  { code: "pago", label: "Pago" },
  { code: "entregue", label: "Entregue" },
  { code: "cancelado", label: "Cancelado" },
] as const;

export type OrderStatusCode = (typeof ORDER_STATUS)[number]["code"];

export const orderStatusLabel = (code: string) =>
  ORDER_STATUS.find((s) => s.code === code)?.label ?? code;

const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(
    new Date(),
  );

const cartItem = z.object({
  slug: z.string().min(1).max(120),
  quantity: z.number().int().min(1).max(99),
});

/** Envio do pedido pelo carrinho (D-059). O banco confere tudo de novo. */
export const sendOrderSchema = z
  .object({
    items: z
      .array(cartItem)
      .min(1, "O carrinho está vazio.")
      .max(60, "Muitos itens no carrinho."),
    name: z.string().trim().min(2, "Informe seu nome.").max(80),
    phone: z
      .string()
      .transform((v) => v.replace(/\D/g, ""))
      .pipe(z.string().regex(/^[0-9]{10,13}$/, "Informe o WhatsApp com DDD.")),
    email: z
      .string()
      .trim()
      .max(160)
      .optional()
      .transform((v) => v || null)
      .pipe(z.string().email("E-mail inválido.").nullable()),
    fulfillment: z.enum(["entrega", "retirada"], {
      message: "Escolha entrega ou retirada.",
    }),
    neighborhood: z
      .string()
      .trim()
      .max(80)
      .optional()
      .transform((v) => v || null),
    desiredDate: z
      .string()
      .optional()
      .transform((v) => v || null)
      .pipe(
        z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.")
          .refine((d) => d >= today(), "A data precisa ser hoje ou depois.")
          .nullable(),
      ),
    notes: z
      .string()
      .trim()
      .max(600, "Use até 600 caracteres.")
      .optional()
      .transform((v) => v || null),
  })
  .refine((d) => d.fulfillment === "retirada" || Boolean(d.neighborhood), {
    path: ["neighborhood"],
    message: "Informe o bairro para a entrega.",
  });

export type SendOrderInput = z.input<typeof sendOrderSchema>;

export const orderUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(
    ORDER_STATUS.map((s) => s.code) as [OrderStatusCode, ...OrderStatusCode[]],
  ),
  staffNotes: z
    .string()
    .trim()
    .max(2000)
    .transform((v) => v || null),
});

import { z } from "zod";

/** Refeições da Chef (D-064): R$ 35 cada, de 5 em 5, a partir de 10. */
export const MEAL_PRICE_CENTS = 3500;
export const MEAL_QUANTITIES = [10, 15, 20, 25, 30, 40, 50] as const;
export const MEAL_HEALTH_CONSENT_TEXT =
  "Autorizo a Emkasa a usar as alergias e restrições que escrevi apenas para preparar as minhas refeições.";

export const MEAL_STATUS = [
  { code: "solicitado", label: "Novo pedido" },
  { code: "enviado", label: "Cardápio enviado" },
  { code: "aprovado", label: "Aprovado pela cliente" },
  { code: "em_producao", label: "Em produção" },
  { code: "entregue", label: "Entregue" },
  { code: "cancelado", label: "Cancelado" },
] as const;
export type MealStatus = (typeof MEAL_STATUS)[number]["code"];
export const mealStatusLabel = (c: string) =>
  MEAL_STATUS.find((s) => s.code === c)?.label ?? c;

export type MenuGroup = {
  key: string;
  label: string;
  /** Quantas opções diferentes deste grupo a cada 10 refeições. */
  per10: number;
  options: string[];
};
export type MealPick = { qty: number; picks: Record<string, string> };

/** Grupos que a equipe vê ao montar um cardápio novo (editáveis). */
export const DEFAULT_GROUPS: MenuGroup[] = [
  { key: "proteina", label: "Proteína", per10: 4, options: [] },
  { key: "carboidrato", label: "Carboidrato", per10: 2, options: [] },
  { key: "legume", label: "Legumes", per10: 2, options: [] },
];

/** Limite de opções diferentes de um grupo para a quantidade pedida. */
export const groupLimit = (g: Pick<MenuGroup, "per10">, quantity: number) =>
  Math.ceil((g.per10 * quantity) / 10);

/** Mesmo conferido no banco; aqui só para avisar antes de enviar. */
export function checkSelection(
  menu: MenuGroup[],
  quantity: number,
  meals: MealPick[],
): string | null {
  const total = meals.reduce((t, m) => t + m.qty, 0);
  if (total !== quantity)
    return `Monte exatamente ${quantity} refeições (agora são ${total}).`;
  for (const g of menu) {
    if (meals.some((m) => !g.options.includes(m.picks[g.key] ?? "")))
      return `Escolha ${g.label.toLowerCase()} em todas as refeições.`;
    const used = new Set(meals.map((m) => m.picks[g.key])).size;
    const limit = groupLimit(g, quantity);
    if (used > limit)
      return `Escolha no máximo ${limit} opções de ${g.label.toLowerCase()}.`;
  }
  return null;
}

const slugKey = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/(^_|_$)/g, "")
    .slice(0, 30) || "grupo";

/** Cardápio digitado pela equipe: um grupo por bloco, opções uma por linha. */
export const menuSchema = z
  .array(
    z.object({
      label: z.string().trim().min(2, "Dê um nome ao grupo.").max(40),
      per10: z.coerce.number().int().min(1).max(10),
      options: z
        .string()
        .transform((t) =>
          [
            ...new Set(
              t
                .split("\n")
                .map((o) => o.trim())
                .filter(Boolean),
            ),
          ].map((o) => o.slice(0, 80)),
        )
        .pipe(
          z.array(z.string()).min(1, "Coloque ao menos uma opção.").max(30),
        ),
    }),
  )
  .min(1, "Monte ao menos um grupo.")
  .max(8)
  .transform((groups) => {
    const seen = new Set<string>();
    return groups.map((g) => {
      let key = slugKey(g.label);
      while (seen.has(key)) key += "_2";
      seen.add(key);
      return { key, ...g } satisfies MenuGroup;
    });
  });

export const mealRequestSchema = z
  .object({
    quantity: z.coerce
      .number()
      .int()
      .refine((q) => q >= 10 && q % 5 === 0 && q <= 200, "Escolha 10, 15, 20…"),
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
    notes: z
      .string()
      .trim()
      .max(600)
      .optional()
      .transform((v) => v || null),
    restrictions: z
      .string()
      .trim()
      .max(600)
      .optional()
      .transform((v) => v || null),
    healthConsent: z.boolean(),
  })
  .refine((d) => !d.restrictions || d.healthConsent, {
    path: ["healthConsent"],
    message: "Para enviar restrições, marque a autorização.",
  });

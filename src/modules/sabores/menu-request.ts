/**
 * Produtos com vários sabores que mudam conforme a semana (D-065): a venda
 * fecha no WhatsApp. O botão abre a conversa já pedindo o cardápio.
 * Só a Salada no pote e os Blends veganos; o resto vai para a lista.
 */
export const FLAVOR_MENUS = {
  saladas: {
    label: "Receber cardápio de saladas",
    message:
      "Olá! Vim pelo site da Emkasa e quero receber o cardápio de saladas no pote disponível.",
    note: "As saladas no pote têm vários sabores. Mandamos o cardápio disponível no WhatsApp e fechamos o seu pedido por lá.",
  },
  blends: {
    label: "Receber cardápio de blends",
    message:
      "Olá! Vim pelo site da Emkasa e quero receber o cardápio de blends veganos disponível.",
    note: "Os blends veganos têm vários sabores. Mandamos o cardápio disponível no WhatsApp e fechamos o seu pedido por lá.",
  },
} as const;
export type FlavorMenu = keyof typeof FLAVOR_MENUS;

export const flavorMenuPath = (kind: FlavorMenu) => `/whatsapp/${kind}`;

/** Qual cardápio de sabores o produto pede, ou null (vai para a lista). */
export function flavorMenuOf(slug: string): FlavorMenu | null {
  if (slug === "salada-no-pote") return "saladas";
  if (slug.startsWith("blend-")) return "blends";
  return null;
}

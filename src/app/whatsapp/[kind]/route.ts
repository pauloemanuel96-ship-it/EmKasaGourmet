import { NextResponse } from "next/server";
import { whatsappLink } from "@/modules/catalogo/store-types";
import { getStoreCatalog } from "@/modules/catalogo/store";
import { FLAVOR_MENUS, type FlavorMenu } from "@/modules/sabores/menu-request";

/** Abre o WhatsApp da Emkasa pedindo o cardápio de sabores (D-065). */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ kind: string }> },
) {
  const { kind } = await params;
  const menu = FLAVOR_MENUS[kind as FlavorMenu];
  if (!menu) return NextResponse.redirect(new URL("/loja", request.url), 302);
  const { whatsapp } = await getStoreCatalog();
  const wa = whatsappLink(whatsapp, menu.message);
  return NextResponse.redirect(wa ?? new URL("/contato", request.url), 302);
}

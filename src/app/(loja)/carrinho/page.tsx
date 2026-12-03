import type { Metadata } from "next";
import { Suspense } from "react";
import { CartView } from "@/components/loja/cart-view";
import { getStoreCatalog } from "@/modules/catalogo/store";

export const metadata: Metadata = { title: "Carrinho" };

export default function CarrinhoPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
      <h1 className="text-4xl">Carrinho</h1>
      <Suspense fallback={<CartView whatsapp={null} />}>
        <CartWithContact />
      </Suspense>
    </main>
  );
}

/** O número oficial do WhatsApp vem das configurações (para o resumo do pedido). */
async function CartWithContact() {
  const { whatsapp } = await getStoreCatalog();
  return <CartView whatsapp={whatsapp} />;
}

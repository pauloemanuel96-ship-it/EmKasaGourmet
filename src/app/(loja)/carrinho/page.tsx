import type { Metadata } from "next";
import { Suspense } from "react";
import { CartView } from "@/components/loja/cart-view";
import { HowToOrderLink } from "@/components/loja/how-to-order";
import { getStoreCatalog } from "@/modules/catalogo/store";

export const metadata: Metadata = { title: "Minha lista de interesses" };

export default function CarrinhoPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
      <h1 className="text-4xl">Minha lista de interesses</h1>
      <p className="text-ink-600 mt-2">
        Junte aqui o que te interessa e envie a solicitação para a nossa equipe.
        A gente confirma valores, data e entrega com você pelo WhatsApp. Nada é
        cobrado no site.{" "}
        <HowToOrderLink className="text-forest-900 font-medium underline underline-offset-4" />
      </p>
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

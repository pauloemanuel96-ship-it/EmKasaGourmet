"use client";

import { useActionState } from "react";
import { syncChamaeFecha } from "@/modules/chamaefecha/actions";
import { IDLE } from "@/modules/catalogo/types";
import { FormMessage, buttonPrimary } from "./catalogo/fields";

export function ChamaeFechaCard({ connected }: { connected: boolean }) {
  const [state, action, pending] = useActionState(syncChamaeFecha, IDLE);
  return (
    <form action={action} className="flex flex-col gap-4">
      <div>
        <h2 className="text-xl">Chama e Fecha</h2>
        <p className="text-ink-600 mt-1 text-sm">
          {connected
            ? "As listas enviadas no site chegam em Pedidos, A confirmar. Depois de mudar produto ou preço, atualize o catálogo para o agente do WhatsApp usar os dados novos."
            : "Atendimento e pedidos pelo WhatsApp. Para ligar, crie uma chave em Configurações, no Chama e Fecha, e coloque na hospedagem do site com o nome CHAMAEFECHA_API_KEY."}
        </p>
      </div>
      <FormMessage state={state} />
      {connected && (
        <div>
          <button type="submit" disabled={pending} className={buttonPrimary}>
            {pending ? "Atualizando…" : "Atualizar catálogo"}
          </button>
        </div>
      )}
    </form>
  );
}

import { HOME_CAMPAIGN } from "@/modules/campanhas/home-campaign";
import { getStoreCatalog } from "@/modules/catalogo/store";
import { AnnouncementTicker, type Announcement } from "./announcement-ticker";

/**
 * Faixa do topo (D-051, antes D-031): passa as campanhas e os serviços e,
 * enquanto a loja não vende de verdade, também o aviso de demonstração. Os
 * textos não prometem desconto nem preço: isso ainda não foi definido.
 */
export async function DemoBanner() {
  const { source } = await getStoreCatalog();
  const items: Announcement[] = [];
  if (HOME_CAMPAIGN === "natal") {
    items.push({
      id: "natal",
      text: "Natal Emkasa: combos para 6 pessoas · monte o seu e ganhe 5% · encomendas até 23/12",
      href: "/natal",
      gold: true,
    });
  }
  items.push(
    {
      id: "chef",
      text: "Novo: Chef Emkasa, a Chef cozinhando na sua casa",
      href: "/chef-emkasa",
      gold: true,
    },
    {
      id: "black-friday",
      text: "Black Friday Emkasa: cadastre-se e receba as ofertas primeiro",
      action: "ofertas",
    },
    {
      id: "box",
      text: "Monte seu BOX pensando em quem mora na sua casa",
      href: "/box",
    },
    {
      id: "aviso",
      action: "como-pedir",
      text:
        source === "demo"
          ? "Como pedir: adicione os itens à sua lista de interesses e envie a solicitação, a equipe confirma valores e entrega pelo WhatsApp. Nada é cobrado no site"
          : "Como pedir: adicione os itens à sua lista de interesses e envie a solicitação, a equipe confirma pelo WhatsApp",
    },
  );
  return <AnnouncementTicker items={items} />;
}

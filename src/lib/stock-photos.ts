/**
 * Fotos de banco (Unsplash, licença gratuita para uso comercial, sem
 * obrigação de crédito) escolhidas uma a uma para os itens sem foto própria
 * (D-062). Ficam até a Emkasa mandar as dela. Servidas pelo otimizador do
 * Next a partir de images.unsplash.com (liberado em next.config.ts).
 */
export const unsplash = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;

/** Horta e Naturais: slug do produto → foto. */
export const HORTA_PHOTOS: Record<string, string> = {
  macaxeira: "photo-1757281096972-10fd02b0f5ea",
  "batata-doce": "photo-1744659749700-c4213f840355",
  inhame: "photo-1757283961582-ab596b0ca595",
  "fruta-pao": "photo-1782141269099-6d6086b2a4b6",
  coentro: "photo-1767156969831-0beee76fa958",
  cebolinha: "photo-1777499699424-e26d608008f4",
  "tomate-cereja": "photo-1524593166156-312f362cada0",
  brocolis: "photo-1784043436699-b4f40f7d7dcd",
  "couve-flor": "photo-1566842600175-97dca489844f",
  couve: "photo-1673643164692-f28262c71c67",
  quiabo: "photo-1425543103986-22abb7d7e8d2",
  alecrim: "photo-1594313016519-640ed47407ea",
  laranja: "photo-1536657464919-892534f60d6e",
  "laranja-lima": "photo-1593278684776-62f6e2dc7604",
  tangerina: "photo-1743071877775-87d87793c8b4",
  limao: "photo-1578855691621-8a08ea00d1fb",
  graviola: "photo-1597621464239-e3590d86cb05",
  abacaxi: "photo-1781292428366-c61960596e2b",
  abacate: "photo-1726177551991-270f9e79b65e",
  manga: "photo-1732472581875-89ff83f18439",
  jaca: "photo-1777732785969-9ec0a5dd1078",
  jabuticaba: "photo-1671554327861-6b81f6ef7461",
  banana: "photo-1603833665858-e61d17a86224",
  acerola: "photo-1612913314831-ab59e717b2fc",
  coco: "photo-1659057107895-dcab0d85cbcb",
  "agua-de-coco": "photo-1628692945318-f44a3c346afb",
  "cana-de-acucar": "photo-1585155113372-6c1808141bf3",
  milho: "photo-1634467524884-897d0af5e104",
  amendoim: "photo-1784043436684-1bfbfb72a8e7",
  "feijao-preto": "photo-1644292538972-2faaadca23e3",
  "feijao-carioca": "photo-1787657513507-a657058d5f25",
  fava: "photo-1785352213556-e0b3a6b871ad",
};

/** Natal: itens que ainda não têm foto da Emkasa. */
export const NATAL_STOCK = {
  frango: "photo-1615557960916-5f4791effe9d",
  strogonoff: "photo-1644592219048-5c070fd3c91c",
  medalhao: "photo-1706650616334-97875fae8521",
  vegetariano: "photo-1673646960062-9aeb2188335f",
  tilapia: "photo-1786997089873-e4c02377bd3d",
  bacalhau: "photo-1513271224036-f526ad664968",
  pudim: "photo-1702728109878-c61a98d80491",
  pave: "photo-1603032305813-be7441bc1037",
} as const;

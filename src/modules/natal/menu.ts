/**
 * Pratos da ceia de Natal (D-054). Lista fixa enquanto o cardápio não vai
 * para o painel: nomes e descrições aprovados pelo Paulo. Sem preço aqui:
 * o valor de Aracaju ainda não foi definido (ver docs/PENDENCIAS.md), então
 * a página mostra "Preço sob consulta". Ingredientes e alergênicos são
 * confirmados no pedido, nunca deduzidos por esta lista.
 */
export type NatalDish = {
  slug: string;
  name: string;
  description: string;
  /** Rendimento ou tamanho, como a cozinha informa. */
  size?: string;
  photo: string;
  alt: string;
};

export type NatalCourse = { title: string; dishes: NatalDish[] };

const photo = (file: string) => `/fotos/natal/${file}.webp`;

export const NATAL_MENU: NatalCourse[] = [
  {
    title: "Pratos principais",
    dishes: [
      {
        slug: "peru-recheado",
        name: "Peru recheado com farofa natalina",
        description:
          "Peru assado inteiro, dourado no forno e recheado com a farofa natalina da casa.",
        size: "Aprox. 5 kg",
        photo: photo("peru-recheado"),
        alt: "Peru assado recheado com farofa, com laço dourado, figos e ameixas na travessa",
      },
      {
        slug: "lombo-de-bacalhau",
        name: "Lombo de bacalhau Gadus morhua",
        description:
          "Com tomatinhos confitados, batatas a murro e brócolis regados com azeite português.",
        size: "3 postas, aprox. 1,3 kg",
        photo: photo("lombo-de-bacalhau"),
        alt: "Postas de bacalhau com tomatinhos, batatas a murro e brócolis numa travessa dourada",
      },
    ],
  },
  {
    title: "Entradas e quiches",
    dishes: [
      {
        slug: "bolinho-de-bacalhau",
        name: "Bolinho de bacalhau",
        description:
          "Receita da casa, com lascas de bacalhau. Entregue congelado, 30 g cada.",
        size: "20 unidades",
        photo: photo("bolinho-de-bacalhau"),
        alt: "Bolinhos de bacalhau dourados numa boleira, um deles aberto mostrando o recheio",
      },
      {
        slug: "quiche-de-bacalhau",
        name: "Quiche de bacalhau",
        description:
          "Massa crocante com recheio cremoso e lascas de bacalhau, gratinada no forno.",
        size: "Aro 26",
        photo: photo("quiche-de-bacalhau"),
        alt: "Quiche de bacalhau gratinada com uma fatia retirada, sobre prato dourado",
      },
      {
        slug: "quiche-brie-damasco",
        name: "Quiche de brie com damasco",
        description: "Recheio cremoso coberto com fatias de brie e damascos.",
        size: "Aro 26",
        photo: photo("quiche-brie-damasco"),
        alt: "Quiche coberta com fatias de brie e damascos, com uma fatia retirada",
      },
      {
        slug: "quiche-cogumelos",
        name: "Quiche de cogumelos",
        description:
          "Recheio cremoso de cogumelos, finalizado com tomilho fresco.",
        size: "Aro 26",
        photo: photo("quiche-cogumelos"),
        alt: "Quiche de cogumelos com tomilho fresco, com uma fatia retirada",
      },
    ],
  },
  {
    title: "Saladas e acompanhamentos",
    dishes: [
      {
        slug: "salada-grao-de-bico-bacalhau",
        name: "Salada de grão-de-bico com lascas de bacalhau",
        description: "Grão-de-bico com lascas de bacalhau, regado com azeite.",
        size: "1 kg",
        photo: photo("salada-grao-de-bico-bacalhau"),
        alt: "Prato fundo com grão-de-bico e lascas de bacalhau",
      },
      {
        slug: "arroz-natalino",
        name: "Arroz natalino",
        description: "Com vinho branco, frutas secas e castanhas-do-pará.",
        photo: photo("arroz-natalino"),
        alt: "Tigela de arroz branco com uvas-passas, damasco, cranberry e castanhas",
      },
    ],
  },
];

export const NATAL_DISH_COUNT = NATAL_MENU.reduce(
  (n, c) => n + c.dishes.length,
  0,
);

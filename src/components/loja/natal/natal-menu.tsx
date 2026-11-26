import Image from "next/image";
import { whatsappLink } from "@/modules/catalogo/store-types";
import { NATAL_MENU, type NatalDish } from "@/modules/natal/menu";
import { NatalSignup } from "./natal-signup";

const GOLD = "#f3dfa2";

function DishCard({
  dish,
  whatsapp,
  priority,
  wide,
}: {
  dish: NatalDish;
  whatsapp: string | null;
  priority: boolean;
  wide: boolean;
}) {
  const wa = whatsappLink(
    whatsapp,
    `Olá! Quero encomendar para o Natal: ${dish.name}. Pode me passar o valor?`,
  );
  return (
    <li className="natal-dish group flex flex-col overflow-hidden rounded-(--radius-media) border border-[#f3dfa2]/20 bg-[#0d1d14]">
      <div
        className={`relative overflow-hidden ${wide ? "aspect-[4/5] sm:aspect-[16/11]" : "aspect-[4/5]"}`}
      >
        <Image
          src={dish.photo}
          alt={dish.alt}
          fill
          priority={priority}
          sizes={
            wide
              ? "(min-width: 1152px) 560px, (min-width: 640px) 50vw, 100vw"
              : "(min-width: 1152px) 280px, (min-width: 640px) 50vw, 100vw"
          }
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#08130d] via-[#08130d]/25 to-transparent"
        />
        {dish.size && (
          <span className="absolute top-3 left-3 rounded-full bg-[#08130d]/70 px-3 py-1 text-xs font-medium text-[#faf6ee] backdrop-blur-sm">
            {dish.size}
          </span>
        )}
        <h3 className="absolute inset-x-4 bottom-3 font-serif text-2xl leading-tight text-balance text-[#faf6ee]">
          {dish.name}
        </h3>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4 pt-3">
        <p className="text-sm text-[#faf6ee]/75">{dish.description}</p>
        <div className="mt-auto flex items-center justify-between gap-3">
          <p className="text-sm font-medium" style={{ color: GOLD }}>
            Preço sob consulta
          </p>
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center rounded-full border border-[#f3dfa2]/50 px-4 text-sm font-medium text-[#f3dfa2] transition-colors hover:bg-[#f3dfa2] hover:text-[#3d1216]"
            >
              Quero este
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

/** Cardápio de Natal com fotos (D-054) e o convite para o cardápio completo. */
export function NatalMenu({ whatsapp }: { whatsapp: string | null }) {
  let index = 0;
  return (
    <section
      id="cardapio"
      aria-labelledby="cardapio-natal-titulo"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-16 sm:px-6"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <p
          className="text-xs font-semibold tracking-widest uppercase"
          style={{ color: GOLD }}
        >
          Cardápio de Natal
        </p>
        <h2
          id="cardapio-natal-titulo"
          className="text-3xl text-[#faf6ee] sm:text-5xl"
        >
          Os pratos da sua ceia
        </h2>
        <p className="max-w-xl text-[#faf6ee]/75">
          Feitos sob encomenda para a noite de Natal. Escolha os seus e a gente
          monta o orçamento com você.
        </p>
      </div>

      {NATAL_MENU.map((course) => (
        <div key={course.title} className="mt-12">
          <h3 className="mb-5 flex items-center gap-3 text-xl text-[#faf6ee] sm:text-2xl">
            <span
              aria-hidden="true"
              className="h-px w-8"
              style={{ background: GOLD }}
            />
            {course.title}
          </h3>
          <ul
            className={`grid gap-5 sm:grid-cols-2 ${course.dishes.length > 2 ? "lg:grid-cols-4" : ""}`}
          >
            {course.dishes.map((dish) => (
              <DishCard
                key={dish.slug}
                dish={dish}
                whatsapp={whatsapp}
                priority={index++ < 2}
                wide={course.dishes.length <= 2}
              />
            ))}
          </ul>
        </div>
      ))}

      <p className="mt-6 text-xs text-[#faf6ee]/55">
        Imagens ilustrativas. Pesos aproximados. Ingredientes e alergênicos são
        confirmados com você no pedido.
      </p>

      <NatalSignup />
    </section>
  );
}

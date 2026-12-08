import Link from "next/link";
import { Suspense } from "react";
import { CookiePreferencesLink } from "@/components/loja/cookie-consent";
import { HowToOrderLink } from "@/components/loja/how-to-order";
import { ThemeToggle } from "@/components/theme-toggle";
import { SOCIAL } from "@/lib/site";
import { whatsappLink } from "@/modules/catalogo/store-types";
import { getStoreCatalog } from "@/modules/catalogo/store";

/**
 * Rodapé (D-058): todas as áreas do site em quatro grupos, o WhatsApp
 * oficial quando estiver cadastrado nas configurações, e a área atendida.
 * Instagram oficial informado pelo Paulo em 02/12/2026. CNPJ e endereço entram quando o Paulo informar
 * (docs/PENDENCIAS.md): nada aqui é inventado.
 */
const GROUPS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Comprar",
    links: [
      { href: "/loja", label: "Loja" },
      { href: "/natal", label: "Natal" },
      { href: "/encomendas", label: "Encomendas" },
      { href: "/box", label: "BOX e assinatura" },
      { href: "/carrinho", label: "Minha lista" },
    ],
  },
  {
    title: "Serviços",
    links: [
      { href: "/chef-emkasa", label: "Chef em casa" },
      { href: "/refeicoes", label: "Refeições da Chef" },
      { href: "/receitas", label: "Receitas" },
      { href: "/escola", label: "Escola" },
      { href: "/clube", label: "Clube" },
    ],
  },
  {
    title: "Sua conta",
    links: [
      { href: "/minha-casa", label: "Minha Casa" },
      { href: "/admin", label: "Painel da equipe" },
    ],
  },
];

/** O número oficial vem das configurações: fica num bloco próprio para não
 * travar a página enquanto carrega (Cache Components exige o Suspense). */
async function FooterWhatsapp() {
  const { whatsapp } = await getStoreCatalog();
  const wa = whatsappLink(whatsapp, "Olá! Vim pelo site da Emkasa.");
  if (!wa) return null;
  return (
    <a
      href={wa}
      target="_blank"
      rel="noopener noreferrer"
      className="bg-forest-900 text-cream-50 hover:bg-forest-700 mt-1 inline-flex min-h-11 w-fit items-center gap-2 rounded-full px-5 text-sm font-medium"
    >
      Fale com a gente no WhatsApp
    </a>
  );
}

export function SiteFooter() {
  const year = 2026;

  return (
    <footer className="border-sand-200 bg-sand-200/50 mt-16 border-t">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-3">
          <p className="text-forest-900 font-serif text-2xl">Emkasa Gourmet</p>
          <p className="text-ink-600 text-sm">
            Alimentar é uma forma de cuidar. Comida saudável feita pela cozinha
            da Chef Angela.
          </p>
          <p className="text-ink-600 flex items-center gap-2 text-sm">
            <span aria-hidden="true" className="fit-dot" />
            Atendemos Aracaju, SE
          </p>
          <Suspense fallback={null}>
            <FooterWhatsapp />
          </Suspense>
          <a
            href={SOCIAL.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink-600 hover:text-forest-900 inline-flex w-fit items-center gap-2 text-sm"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle
                cx="17.5"
                cy="6.5"
                r="1"
                fill="currentColor"
                stroke="none"
              />
            </svg>
            <span>
              <span className="sr-only">Instagram: </span>
              {SOCIAL.instagramHandle}
            </span>
          </a>
          <ThemeToggle className="-ml-3" />
        </div>

        {GROUPS.map((g) => (
          <nav
            key={g.title}
            aria-label={g.title}
            className="flex flex-col gap-2 text-sm"
          >
            <p className="text-forest-900 mb-1 text-xs font-semibold tracking-widest uppercase">
              {g.title}
            </p>
            {g.links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-ink-600 hover:text-forest-900 w-fit"
              >
                {l.label}
              </Link>
            ))}
            {g.title === "Sua conta" && (
              <>
                <HowToOrderLink className="text-ink-600 hover:text-forest-900 w-fit text-left" />
                <CookiePreferencesLink />
                <Link
                  href="/privacidade"
                  className="text-ink-600 hover:text-forest-900 w-fit"
                >
                  Privacidade
                </Link>
              </>
            )}
          </nav>
        ))}
      </div>

      <div className="border-sand-200 border-t">
        <div className="text-ink-600 mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs sm:flex-row sm:items-start sm:justify-between sm:gap-8 sm:px-6">
          <p>© {year} Emkasa Gourmet. Todos os direitos reservados.</p>
          <p className="max-w-xl sm:text-right">
            Alergênicos seguem a ficha técnica de cada produto. Em caso de
            alergia grave, fale com a equipe antes de comprar. Site em fase de
            testes.
          </p>
        </div>
      </div>
    </footer>
  );
}

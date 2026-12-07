import { VideoBackdrop } from "@/components/loja/video-backdrop";
import { ShareButton } from "@/components/loja/share-button";
import type { Metadata } from "next";
import Link from "next/link";
import { NatalMenu } from "@/components/loja/natal/natal-menu";
import { getStoreCatalog } from "@/modules/catalogo/store";
import { whatsappLink } from "@/modules/catalogo/store-types";
import {
  NATAL_COMBO_MIN,
  NATAL_ORDER_DEADLINE_LABEL,
} from "@/modules/natal/menu";

export const metadata: Metadata = {
  title: "Natal Emkasa",
  description:
    "Combos de Natal para 6 pessoas e pratos avulsos sob encomenda, preparados pela cozinha da Chef Angela. Monte seu combo e ganhe 5%.",
  // Prévia ao compartilhar no WhatsApp e no Instagram: a mesa de Natal.
  openGraph: {
    title: "Natal Emkasa · combos para 6 pessoas e monte o seu com 5%",
    description:
      "Ceia de Natal sob encomenda em Aracaju, pela cozinha da Chef Angela. Encomendas até 23 de dezembro.",
    images: [
      {
        url: "/fotos/og-natal.jpg",
        width: 1200,
        height: 630,
        alt: "Mesa de Natal com peru, acompanhamentos e bolo",
      },
    ],
  },
  twitter: { card: "summary_large_image", images: ["/fotos/og-natal.jpg"] },
};

const GOLD = "#f3dfa2";

export default async function NatalPage() {
  const catalog = await getStoreCatalog();
  const wa = whatsappLink(
    catalog.whatsapp,
    "Olá! Quero encomendar a ceia de Natal da Emkasa. Pode me ajudar?",
  );
  const order = (label: string) =>
    wa ? (
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center rounded-full px-6 font-semibold text-[#3d1216] active:scale-[0.97]"
        style={{ background: GOLD }}
      >
        {label}
      </a>
    ) : (
      <a
        href="#cardapio"
        className="inline-flex min-h-11 items-center rounded-full px-6 font-semibold text-[#3d1216] active:scale-[0.97]"
        style={{ background: GOLD }}
      >
        Montar minha ceia
      </a>
    );

  // Destaques do Natal (no lugar da árvore 3D, retirada a pedido do Paulo).
  const highlights = [
    {
      eyebrow: "Combos para 6 pessoas",
      title: "A partir de R$ 450",
      text: "Prato principal e três acompanhamentos, prontos para a mesa.",
    },
    {
      eyebrow: "Monte seu combo",
      title: "5% de desconto",
      text: `Leve ${NATAL_COMBO_MIN} pratos avulsos diferentes e o desconto entra sozinho na sua lista.`,
    },
    {
      eyebrow: "Prazo",
      title: `Até ${NATAL_ORDER_DEADLINE_LABEL}`,
      text: "Adicione à sua lista e envie a solicitação: a equipe confirma a entrega com você.",
    },
  ];

  return (
    <main className="-mb-16 bg-[#08130d] text-[#faf6ee]">
      {/* Abertura em vídeo (D-053): a mesa de Natal em movimento lento */}
      <section
        aria-label="Natal Emkasa"
        className="relative isolate flex min-h-[calc(100svh-9rem)] items-end overflow-hidden md:min-h-[calc(100svh-6.5rem)] md:items-center"
      >
        <VideoBackdrop
          base="/video/natal"
          poster="/video/natal-poster.webp"
          alt="Mesa de Natal com peru assado, figos, minissanduíches e bolo"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-[#08130d] via-[#08130d]/70 to-[#08130d]/0 md:bg-gradient-to-r md:from-[#08130d]/95 md:via-[#3d1216]/55 md:to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-b from-transparent to-[#08130d]"
        />
        <div className="mx-auto w-full max-w-6xl px-4 pt-56 pb-12 sm:px-6 md:py-16">
          <div className="flex max-w-xl flex-col gap-5">
            <p
              className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase"
              style={{ color: GOLD }}
            >
              <span aria-hidden="true" className="fit-dot" />
              Natal Emkasa
            </p>
            <h1 className="text-4xl text-[#faf6ee] sm:text-6xl">
              A ceia que cuida de quem{" "}
              <em style={{ color: GOLD }}>senta à mesa.</em>
            </h1>
            <p className="text-base text-[#faf6ee]/85 sm:text-lg">
              Combos para 6 pessoas e pratos avulsos para montar a sua ceia,
              preparados pela cozinha da Chef Angela. Encomendas até{" "}
              {NATAL_ORDER_DEADLINE_LABEL}.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#cardapio"
                className="inline-flex min-h-11 items-center rounded-full px-6 font-semibold text-[#3d1216] active:scale-[0.97]"
                style={{ background: GOLD }}
              >
                Montar minha ceia
              </a>
              <ShareButton
                tone="dark"
                title="Natal Emkasa"
                text="A ceia de Natal da Emkasa, natural e sob encomenda:"
                path="/natal"
              />
            </div>
          </div>
        </div>
        <p className="absolute bottom-3 left-4 text-[11px] text-[#faf6ee]/55 sm:left-6">
          Imagem ilustrativa
        </p>
      </section>

      {/* Destaques do Natal */}
      <section
        aria-label="Destaques do Natal"
        className="mx-auto grid max-w-6xl gap-4 px-4 pt-12 sm:grid-cols-3 sm:px-6"
      >
        {highlights.map((h) => (
          <a
            key={h.eyebrow}
            href="#cardapio"
            className="group rounded-(--radius-media) border border-[#f3dfa2]/25 bg-[#f3dfa2]/[0.05] p-6 transition-colors hover:border-[#f3dfa2]/60"
          >
            <p
              className="text-xs font-semibold tracking-widest uppercase"
              style={{ color: GOLD }}
            >
              {h.eyebrow}
            </p>
            <p className="mt-2 font-serif text-3xl text-[#faf6ee]">{h.title}</p>
            <p className="mt-2 text-sm text-[#faf6ee]/75">{h.text}</p>
          </a>
        ))}
      </section>

      <NatalMenu />

      <section
        aria-labelledby="como-encomendar"
        className="mx-auto max-w-6xl px-4 pt-16 sm:px-6"
      >
        <h2 id="como-encomendar" className="mb-6 text-3xl text-[#faf6ee]">
          Como encomendar
        </h2>
        <ol className="grid gap-6 border-y border-[#f3dfa2]/20 py-8 sm:grid-cols-3">
          {[
            [
              "Monte sua lista",
              "Um combo para 6 pessoas ou 3 pratos avulsos com 5% de desconto.",
            ],
            [
              "Envie a solicitação",
              "Sem pagamento no site: a equipe confirma valores e entrega pelo WhatsApp.",
            ],
            [
              "Encomende até 23/12",
              "Combinamos com você a retirada ou a entrega da ceia.",
            ],
          ].map(([t, d], i) => (
            <li key={t} className="flex flex-col gap-2">
              <span className="font-serif text-3xl" style={{ color: GOLD }}>
                {i + 1}
              </span>
              <p className="font-medium text-[#faf6ee]">{t}</p>
              <p className="text-sm text-[#faf6ee]/70">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div
          className="flex flex-col items-start gap-4 rounded-(--radius-media) p-8 sm:p-12"
          style={{
            background:
              "radial-gradient(90% 140% at 90% 10%, #7a1a22 0%, #3d1216 45%, #1d0c0e 100%)",
          }}
        >
          <h2 className="text-3xl text-[#faf6ee] sm:text-4xl">
            Garanta a sua ceia.
          </h2>
          <p className="max-w-prose text-[#faf6ee]/80">
            Fale com a gente e monte a mesa do seu Natal.
          </p>
          <div className="flex flex-wrap gap-3">
            {order("Falar com a Emkasa no WhatsApp")}
            <Link
              href="/carrinho"
              className="inline-flex min-h-11 items-center rounded-full border border-[#f3dfa2]/60 px-6 font-medium text-[#f3dfa2]"
            >
              Ver minha lista
            </Link>
            <Link
              href="/encomendas"
              className="inline-flex min-h-11 items-center rounded-full border border-[#faf6ee]/40 px-6 font-medium text-[#faf6ee]"
            >
              Outras encomendas
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

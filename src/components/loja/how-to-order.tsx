"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CONSENT_EVENT, readConsent } from "@/modules/consent/cookies";

/** Outros componentes abrem este aviso disparando este evento. */
export const HOW_TO_OPEN_EVENT = "emkasa:como-pedir";

const KEY = "emkasa:como-pedir";
/** Onde o aviso não abre sozinho, para não atrapalhar quem já está pedindo. */
const QUIET = ["/carrinho", "/checkout", "/pedido", "/minha-casa", "/entrar"];

const STEPS = [
  {
    title: "Monte sua lista",
    text: "Toque em “Adicionar à lista” nos pratos, combos e produtos que te interessam.",
  },
  {
    title: "Envie a solicitação",
    text: "Em Minha lista, diga seu nome, WhatsApp e se prefere entrega ou retirada. Nada é cobrado no site.",
  },
  {
    title: "A gente fala com você",
    text: "A equipe confirma valores, data e entrega pelo WhatsApp e combina o pagamento com você.",
  },
];

function seen() {
  try {
    return localStorage.getItem(KEY) === "visto";
  } catch {
    return true;
  }
}

/**
 * "Como pedir" (D-063): no lugar do aviso de ofertas. Aparece uma vez por
 * pessoa, depois da escolha de cookies, e pode ser reaberto pela faixa do
 * topo, pelo rodapé e pela página da lista.
 */
export function HowToOrder() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const quiet = QUIET.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (quiet || seen()) return;
    let timer = 0;
    const show = () => {
      timer = window.setTimeout(() => setOpen(true), 2500);
    };
    if (readConsent() !== null) show();
    const onConsent = () => show();
    window.addEventListener(CONSENT_EVENT, onConsent, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(CONSENT_EVENT, onConsent);
    };
  }, [quiet]);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(HOW_TO_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(HOW_TO_OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    try {
      localStorage.setItem(KEY, "visto");
    } catch {
      // sem armazenamento: só não lembra
    }
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div
      className="lead-pop fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-[#040a06]/75 p-4 backdrop-blur-sm"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="como-pedir-titulo"
        className="lead-card relative w-full max-w-md overflow-hidden rounded-[28px] border border-[#faf6ee]/15 text-[#faf6ee] shadow-2xl"
        style={{
          background:
            "radial-gradient(120% 90% at 100% 0%, #24402f 0%, #152519 45%, #08130d 100%)",
        }}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Fechar"
          className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full text-2xl leading-none text-[#faf6ee]/80 hover:bg-[#faf6ee]/10"
        >
          ×
        </button>

        <div className="relative px-6 pt-9 sm:px-8">
          <span
            aria-hidden="true"
            className="lead-glow absolute -top-16 -right-10 size-48 rounded-full bg-[#8fd14f] blur-3xl"
          />
          <p className="relative text-xs font-semibold tracking-widest text-[#fed216] uppercase">
            Como pedir na Emkasa
          </p>
          <h2
            id="como-pedir-titulo"
            className="relative mt-2 text-3xl leading-tight text-[#faf6ee] sm:text-4xl"
          >
            Você escolhe. A gente cuida do resto.
          </h2>
        </div>

        <ol className="relative flex flex-col gap-4 px-6 pt-6 sm:px-8">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-[#fed216] font-semibold text-[#12200f]"
              >
                {i + 1}
              </span>
              <div>
                <p className="font-semibold text-[#faf6ee]">{s.title}</p>
                <p className="text-sm text-[#faf6ee]/75">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <p className="mx-6 mt-5 rounded-2xl bg-[#faf6ee]/8 p-3 text-sm text-[#faf6ee]/85 sm:mx-8">
          <strong className="text-[#fed216]">Natal:</strong> encomendas até 23
          de dezembro. Leve 3 pratos avulsos e ganhe 5%.
        </p>

        <div className="flex flex-col gap-2 px-6 pt-5 pb-7 sm:px-8">
          <Link
            href="/natal#cardapio"
            onClick={close}
            className="flex min-h-12 items-center justify-center rounded-full bg-[#fed216] px-6 font-semibold text-[#12200f]"
          >
            Começar pelo Natal
          </Link>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/loja"
              onClick={close}
              className="flex min-h-12 items-center justify-center rounded-full border border-[#faf6ee]/30 px-4 text-sm font-medium"
            >
              Ver a loja
            </Link>
            <button
              type="button"
              onClick={close}
              className="min-h-12 rounded-full border border-[#faf6ee]/30 px-4 text-sm font-medium"
            >
              Entendi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Link "Como pedir?" que reabre o aviso (rodapé, lista, faixa do topo). */
export function HowToOrderLink({
  className = "",
  children = "Como pedir?",
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(HOW_TO_OPEN_EVENT))}
      className={className}
    >
      {children}
    </button>
  );
}

"use client";

import { useActionState, useEffect, useState } from "react";
import { captureLead, type LeadState } from "@/modules/leads/actions";
import { rememberOrigin } from "@/modules/leads/origin";
import { LEAD_CONSENT_TEXT } from "@/modules/leads/popup-config";
import { track } from "@/modules/trafego/tracker";

const initial: LeadState = { status: "idle" };

/**
 * "Em breve mais opções" (D-054): cadastro para receber o cardápio completo
 * de Natal. Usa o mesmo cadastro de contatos (consentimento gravado), com a
 * campanha "natal" para aparecer separada no painel.
 */
export function NatalSignup() {
  const [state, action, pending] = useActionState(captureLead, initial);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    // Lido depois da montagem: o navegador guarda a origem do primeiro acesso.
    const id = requestAnimationFrame(() =>
      setOrigin(JSON.stringify(rememberOrigin())),
    );
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (state.status === "ok") track("lead");
  }, [state.status]);

  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const field =
    "min-h-12 w-full rounded-(--radius-control) border border-[#faf6ee]/25 bg-[#08130d]/40 px-4 text-[#faf6ee] placeholder:text-[#faf6ee]/50 focus:border-[#f3dfa2] focus:outline-none";

  return (
    <div
      id="cardapio-completo"
      className="natal-soon relative mt-14 scroll-mt-24 overflow-hidden rounded-(--radius-media) border border-[#f3dfa2]/30 p-6 sm:p-10"
      style={{
        background:
          "radial-gradient(90% 140% at 100% 0%, #7a1a22 0%, #3d1216 45%, #12090a 100%)",
      }}
    >
      <span
        aria-hidden="true"
        className="natal-soon-glow absolute -top-24 -right-16 size-72 rounded-full bg-[#f3dfa2] opacity-20 blur-3xl"
      />
      <div className="relative grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-center">
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-widest text-[#f3dfa2] uppercase">
            <span aria-hidden="true" className="fit-dot" />
            Em breve mais opções
          </p>
          <h3 className="text-3xl leading-tight text-[#faf6ee] sm:text-4xl">
            O cardápio completo está chegando. Acompanhe.
          </h3>
          <p className="text-[#faf6ee]/80">
            Novas entradas, pratos e sobremesas de Natal entram aqui nos
            próximos dias. Deixe seu contato e receba o cardápio completo
            primeiro.
          </p>
        </div>

        {state.status === "ok" ? (
          <p
            role="status"
            className="rounded-(--radius-control) border border-[#f3dfa2]/40 bg-[#08130d]/40 p-5 text-lg text-[#faf6ee]"
          >
            Pronto! Assim que o cardápio completo sair, ele chega para você.
          </p>
        ) : (
          <form action={action} className="flex flex-col gap-3">
            <input type="hidden" name="campaign" value="natal" />
            <input type="hidden" name="origin" value={origin} />
            {/* campo-isca para robôs: escondido de pessoas e leitores de tela */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />
            <div>
              <label htmlFor="natal-name" className="sr-only">
                Seu nome
              </label>
              <input
                id="natal-name"
                name="name"
                required
                autoComplete="name"
                placeholder="Seu nome"
                aria-invalid={Boolean(errors.name)}
                className={field}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-[#ffb4a8]">{errors.name[0]}</p>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="natal-email" className="sr-only">
                  Seu e-mail
                </label>
                <input
                  id="natal-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Seu e-mail"
                  aria-invalid={Boolean(errors.email)}
                  className={field}
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-[#ffb4a8]">
                    {errors.email[0]}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="natal-phone" className="sr-only">
                  Seu WhatsApp com DDD
                </label>
                <input
                  id="natal-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="WhatsApp com DDD (opcional)"
                  aria-invalid={Boolean(errors.phone)}
                  className={field}
                />
                {errors.phone && (
                  <p className="mt-1 text-sm text-[#ffb4a8]">
                    {errors.phone[0]}
                  </p>
                )}
              </div>
            </div>
            <label className="flex items-start gap-3 text-sm text-[#faf6ee]/80">
              <input
                type="checkbox"
                name="consent"
                required
                className="mt-0.5 size-5 shrink-0 accent-[#f3dfa2]"
              />
              <span>{LEAD_CONSENT_TEXT}</span>
            </label>
            {errors.consent && (
              <p className="text-sm text-[#ffb4a8]">{errors.consent[0]}</p>
            )}
            {state.status === "error" && !state.fieldErrors && (
              <p role="alert" className="text-sm text-[#ffb4a8]">
                {state.message}
              </p>
            )}
            <button
              type="submit"
              disabled={pending}
              className="min-h-12 rounded-full bg-[#f3dfa2] px-6 font-semibold text-[#3d1216] transition-transform active:scale-[0.98] disabled:opacity-60"
            >
              {pending ? "Enviando…" : "Quero receber o cardápio completo"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

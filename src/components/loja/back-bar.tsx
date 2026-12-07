"use client";

import { usePathname, useRouter } from "next/navigation";

/** Para onde "Voltar" leva quando a pessoa chegou direto pelo link. */
function parentOf(path: string): string {
  if (path.startsWith("/produto/natal-")) return "/natal#cardapio";
  if (path.startsWith("/produto/horta-")) return "/loja?secao=horta-e-naturais";
  if (path.startsWith("/produto/")) return "/loja";
  if (path.startsWith("/receitas/")) return "/receitas";
  if (path.startsWith("/pedido/")) return "/minha-casa";
  if (path.startsWith("/cardapio/")) return "/minha-casa";
  const up = path.replace(/\/[^/]+\/?$/, "");
  return up || "/";
}

/**
 * Botão "Voltar" em todas as páginas menos a inicial (D-063). Volta no
 * histórico quando a pessoa veio de dentro do site; quando chegou direto
 * (link compartilhado, busca), leva à página de cima.
 */
export function BackBar() {
  const pathname = usePathname();
  const router = useRouter();
  if (pathname === "/") return null;

  function back() {
    let internal = false;
    try {
      internal =
        window.history.length > 1 &&
        document.referrer !== "" &&
        new URL(document.referrer).origin === window.location.origin;
    } catch {
      internal = false;
    }
    if (internal) router.back();
    else router.push(parentOf(pathname));
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-3 sm:px-6">
      <button
        type="button"
        onClick={back}
        className="text-forest-900 hover:bg-sand-200 border-sand-200 inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
        Voltar
      </button>
    </div>
  );
}

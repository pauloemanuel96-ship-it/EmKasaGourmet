import Link from "next/link";

/** Página não encontrada (link antigo, produto que saiu, endereço digitado errado). */
export default function NotFound() {
  return (
    <main className="bg-cream-50 text-ink-900 grid min-h-svh place-items-center px-6 py-16">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <p className="text-leaf-700 text-xs font-medium tracking-widest uppercase">
          Página não encontrada
        </p>
        <h1 className="text-forest-900 text-4xl">
          Esse prato saiu do cardápio.
        </h1>
        <p className="text-ink-600">
          O endereço pode ter mudado ou o item não está mais disponível. Veja o
          que temos hoje na loja.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/loja"
            className="bg-forest-900 text-cream-50 inline-flex min-h-12 items-center rounded-full px-6 font-semibold"
          >
            Ir para a loja
          </Link>
          <Link
            href="/"
            className="border-forest-900 text-forest-900 inline-flex min-h-12 items-center rounded-full border px-6 font-medium"
          >
            Página inicial
          </Link>
        </div>
      </div>
    </main>
  );
}

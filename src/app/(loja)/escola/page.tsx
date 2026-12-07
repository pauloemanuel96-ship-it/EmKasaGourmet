import type { Metadata } from "next";
import { COURSES } from "@/demo/data";
import { CourseSignup } from "@/components/loja/course-signup";

export const metadata: Metadata = { title: "Escola" };

export default function EscolaPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
      <p className="text-leaf-700 text-xs font-medium tracking-widest uppercase">
        Emkasa Escola
      </p>
      <h1 className="mb-3 text-4xl">Aprenda com a Chef Angela</h1>
      <p className="text-ink-600 mb-10 max-w-prose">
        Cursos e oficinas para cozinhar melhor em casa. Escolha o curso, toque
        em &quot;Quero me inscrever&quot; e envie a inscrição pela sua lista: a
        equipe fala com você pelo WhatsApp com valores, datas e vagas.
      </p>
      <ul className="grid gap-6 md:grid-cols-3">
        {COURSES.map((c) => (
          <li
            key={c.slug}
            className="bg-paper flex flex-col gap-3 rounded-(--radius-media) p-6"
          >
            <p className="text-leaf-700 text-xs font-medium tracking-wide uppercase">
              {c.format}
            </p>
            <h2 className="text-xl">{c.title}</h2>
            <p className="text-ink-600 flex-1 text-sm">{c.summary}</p>
            <p className="text-terracotta-500 text-sm font-medium">
              Valor e datas a confirmar
            </p>
            <CourseSignup slug={c.slug} title={c.title} format={c.format} />
          </li>
        ))}
      </ul>
    </main>
  );
}

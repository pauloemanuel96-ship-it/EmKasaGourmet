import type { Metadata } from "next";
import { Suspense } from "react";
import { CookiePreferencesLink } from "@/components/loja/cookie-consent";
import { whatsappLink } from "@/modules/catalogo/store-types";
import { getStoreCatalog } from "@/modules/catalogo/store";

export const metadata: Metadata = {
  title: "Privacidade",
  description:
    "Como a Emkasa Gourmet usa e protege os seus dados pessoais, conforme a LGPD.",
};

const UPDATED = "07/12/2026";

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "Quem cuida dos seus dados",
    body: [
      "A Emkasa Gourmet, de Aracaju (SE), é a responsável pelos dados pessoais tratados neste site, nos termos da Lei Geral de Proteção de Dados (Lei 13.709/2018).",
    ],
  },
  {
    title: "Quais dados usamos e para quê",
    body: [
      "Lista de interesses e solicitações: nome, WhatsApp, e-mail (opcional), bairro, data desejada e os itens escolhidos, para a equipe falar com você, confirmar valores e combinar a entrega. Base legal: procedimentos preliminares ao contrato, a seu pedido.",
      "Conta Minha Casa: nome, e-mail, telefone, endereços e as pessoas da casa que você cadastrar, para guardar seus pedidos e preferências. Base legal: execução do contrato.",
      "Alergias, restrições e informações de saúde (suas ou da sua família, no Chef Emkasa e nas Refeições da Chef): são dados sensíveis. Só usamos com o seu consentimento expresso, marcado no formulário, e apenas para preparar o seu atendimento. Nunca vão para anúncios nem para ferramentas de inteligência artificial. Você pode retirar o consentimento quando quiser.",
      "Contatos e novidades: nome e WhatsApp ou e-mail, quando você pede o cardápio ou se inscreve. Base legal: consentimento.",
      "Medição de visitas e anúncios: só com a sua permissão no aviso de cookies (veja abaixo).",
    ],
  },
  {
    title: "Cookies",
    body: [
      "Necessários: mantêm o login, a lista de interesses, o tema e a sua escolha de cookies. Ficam sempre ligados.",
      "Medição: contam visitas com códigos aleatórios que identificam o navegador, não a pessoa. Só funcionam se você permitir.",
      "Anúncios: avisam o Google e a Meta quando alguém chega por um anúncio. Só funcionam se você permitir.",
    ],
  },
  {
    title: "Com quem compartilhamos",
    body: [
      "Usamos fornecedores para hospedar o site e o banco de dados (Vercel e Supabase), que podem guardar dados fora do Brasil com as garantias exigidas pela LGPD. Se você envia uma lista de pedido, seu nome, telefone e os itens também vão para o Chama e Fecha, o sistema que a equipe usa para atender e organizar pedidos. O WhatsApp é usado quando você escolhe falar por lá. Não vendemos seus dados.",
    ],
  },
  {
    title: "Por quanto tempo guardamos",
    body: [
      "Enquanto a sua conta estiver ativa ou pelo tempo necessário para o atendimento e para obrigações legais (por exemplo, fiscais). Depois, os dados são apagados ou anonimizados.",
    ],
  },
  {
    title: "Seus direitos",
    body: [
      "Você pode pedir a qualquer momento: confirmação e acesso aos seus dados, correção, anonimização ou exclusão, portabilidade, informação sobre compartilhamento e revogação do consentimento (art. 18 da LGPD). Também pode reclamar à ANPD.",
    ],
  },
  {
    title: "Segurança",
    body: [
      "O acesso aos dados é restrito à equipe que precisa deles, com permissões por função e registro das alterações. As conexões são criptografadas (HTTPS).",
    ],
  },
];

async function Contact() {
  const { whatsapp } = await getStoreCatalog();
  const wa = whatsappLink(
    whatsapp,
    "Olá! Quero falar sobre os meus dados pessoais (privacidade).",
  );
  return wa ? (
    <a
      href={wa}
      target="_blank"
      rel="noopener noreferrer"
      className="text-forest-900 font-medium underline"
    >
      Falar com a Emkasa pelo WhatsApp
    </a>
  ) : null;
}

export default function PrivacidadePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6">
      <p className="text-leaf-700 text-xs font-medium tracking-widest uppercase">
        Privacidade
      </p>
      <h1 className="mt-1 text-4xl">Como cuidamos dos seus dados</h1>
      <p className="text-ink-600 mt-2 text-sm">Atualizado em {UPDATED}.</p>
      <div className="mt-8 flex flex-col gap-8">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="text-2xl">{s.title}</h2>
            <div className="text-ink-600 mt-2 flex flex-col gap-2">
              {s.body.map((b) => (
                <p key={b.slice(0, 30)}>{b}</p>
              ))}
            </div>
          </section>
        ))}
        <section>
          <h2 className="text-2xl">Fale com a gente</h2>
          <p className="text-ink-600 mt-2">
            Para exercer seus direitos ou tirar dúvidas sobre privacidade:
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <Suspense fallback={null}>
              <Contact />
            </Suspense>
            <CookiePreferencesLink />
          </div>
        </section>
      </div>
    </main>
  );
}

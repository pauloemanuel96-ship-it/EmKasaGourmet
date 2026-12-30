# DECISIONS — Emkasa Gourmet

> Registro de decisões (ADR curto). Status: **Aceita**, **Proposta** (aguarda Paulo) ou **Substituída**.
> Preços consultados em 15/11/2026; conferir nos sites oficiais antes de contratar.

## D-001 — Next.js + TypeScript + Tailwind + shadcn/ui · **Aceita**
**Por quê:** SSR/ISR para SEO de catálogo e receitas, Server Actions reduzem API própria, ecossistema enorme e é o que o Claude Code domina melhor. shadcn/ui copia componentes para o repo (sem dependência travada).
**Alternativas:** Astro (ótimo para conteúdo, mais fraco para painel interativo); Remix (equivalente, comunidade menor).

## D-002 — Supabase (Postgres + Auth + Storage) · **Aceita**
**Por quê:** Postgres real (transações, constraints, RLS, pg_cron) é obrigatório para estoque e pedidos. Auth e Storage no mesmo lugar reduzem peças.
**Alternativas:** Firebase (NoSQL dificulta estoque transacional e relatórios); Neon + Auth.js (mais peças para manter).
**Custo e limite:** o plano Free tem 2 projetos ativos e 500 MB de banco por projeto, pausa após 1 semana de inatividade e não inclui backup. O Pro custa a partir de US$ 25/mês, com backup diário.
**Decisão:** começar no Free + backup externo diário (GitHub Actions). Migrar para o Pro quando o faturamento mensal justificar ou ao lançar assinaturas (Fase 5), o que vier primeiro. Uma loja com pedidos diários não fica 7 dias inativa, mas o risco está documentado.

## D-003 — Hospedagem · **Proposta (decisão do Paulo antes do lançamento)**
**Fato:** o plano Hobby da Vercel é restrito a uso pessoal e não comercial. Uso comercial exige o Pro (US$ 20/usuário/mês). Uma loja que vende **é** uso comercial.
**Opções:**
| Opção | Custo | Prós | Contras |
|---|---|---|---|
| A. Vercel Pro | US$ 20/mês | zero atrito com Next.js, previews automáticos | custo fixo desde o lançamento |
| B. Cloudflare Workers (adaptador OpenNext) | gratuito até limites generosos **[conferir termos/limites no início da Fase 2]** | custo zero, CDN global | alguns recursos do Next exigem ajuste; mais configuração |
| C. VPS própria (Coolify/Docker) | ~US$ 5–7/mês | controle total | Paulo vira responsável por servidor, atualizações e segurança |

**Recomendação:** desenvolver na Vercel Hobby (protótipo é permitido) e, na Fase 2, **testar a opção B**. Se funcionar sem gambiarra, lançar nela; se der atrito, Vercel Pro. Evitar C enquanto a equipe técnica for uma pessoa.

## D-004 — Sem n8n no MVP · **Aceita**
**Por quê:** os jobs do MVP (expirar reservas, lembretes) cabem no `pg_cron`. n8n exige servidor próprio ou plano pago e vira mais um sistema para manter.
**Reavaliar:** Fase 5–6 (automações de marketing, integrações com terceiros).

## D-005 — Mercado Pago Checkout Pro · **Aceita**
**Por quê:** o cartão é digitado no ambiente do MP (sem PCI na plataforma), aceita Pix e cartão, não tem mensalidade e o Paulo já conhece a operação e as contestações do MP.
**Custo de referência (Checkouts MP, nov/2026):** Pix 0,99%; crédito entre 3,98% e 4,98% conforme o prazo de recebimento. Conferir na conta da Emkasa.
**Alternativas:** Checkout Transparente (melhor UX, mais trabalho e mais responsabilidade); Stripe (Pix com menos maturidade local); Pix manual (zero taxa, mas conciliação manual: aceitável só como plano B).
**Assinaturas (Fase 5):** avaliar "Planos de assinatura" do MP vs. cobrança por ciclo gerada pelo sistema.

## D-006 — Estoque como livro-razão · **Aceita**
Saldo derivado de `inventory_movements` imutáveis; `stock_levels` materializado por trigger com `CHECK available >= 0`.
**Por quê:** atende "quem, quando, quanto e por quê", permite auditoria e reconstrução, e o banco impede venda sem estoque mesmo com bug na aplicação.

## D-007 — Regras críticas em funções Postgres · **Aceita**
`create_order`, `confirm_payment`, `cancel_order` e `register_stock_movement` ficam no banco, em transação com lock de linha.
**Trade-off:** SQL é menos familiar que TS, por isso exige teste de banco obrigatório (D-017) para cada função.

## D-008 — Assistente operacional na Fase 3, tela "Hoje" no MVP · **Proposta**
Ver ROADMAP. Reduz risco e custo no lançamento, e a IA chega depois operando sobre fluxo real.

## D-009 — Busca no Postgres · **Aceita**
FTS `portuguese` + `unaccent` + `pg_trgm`. Algolia/Meilisearch só se o catálogo passar de alguns milhares de itens.

## D-010 — Skills do Claude Code · **Aceita**
Mantidas as skills já instaladas, de fontes oficiais e conhecidas: `supabase`, `supabase-postgres-best-practices`, `vercel-react-best-practices`, `ui-ux-pro-max`.
**Não instalar** os repositórios sugeridos no briefing do ChatGPT (`tyfarrago-hub/taste`, `dawitlabs/ui-skills`, `darasoba/agent-skills`, `Jamaalx/claude-skills`) sem antes ler o conteúdo: são autores desconhecidos, skills podem conter scripts executáveis, e sobrepõem o que já está instalado. Se um deles for adotado, registrar aqui com o motivo.
**Auditoria de segurança antes do lançamento:** feita com checklist próprio (SECURITY_AND_PRIVACY) + revisão de código, não com skill de terceiros.

## D-011 — Checkout sem conta · **Aceita**
Menos atrito na primeira compra; conta opcional depois. Telefone como identificador do cliente.

## D-012 — PWA agora, Capacitor depois · **Aceita**
Manifest + ícones no MVP. App nas lojas só quando houver motivo (notificações push nativas, assinatura recorrente madura).

## D-013 — "BOX orgânicos" renomeado para "BOX da Horta" · **Proposta**
Até a validação da certificação dos produtores (SECURITY_AND_PRIVACY §6).

## D-014 — Fontes self-hosted · **Aceita**
Fraunces e Inter via pacotes `@fontsource-variable/*` carregados com `next/font/local`.
**Por quê:** o build não depende de acesso ao Google Fonts, nenhum dado do visitante vai para o Google (LGPD) e o resultado é o mesmo do `next/font/google`.

## D-015 — npm em vez de pnpm · **Aceita**
O Paulo já usa npm no Windows (`npm.cmd`). Uma ferramenta a menos para instalar. Substitui a menção a pnpm na versão inicial dos documentos.

## D-016 — Visibilidade do repositório · **Proposta**
O repositório `EmKasaGourmet` está **público**. Hoje não há segredos nele, mas os documentos expõem a estratégia do negócio e o schema do banco.
**Recomendação:** torná-lo privado (Settings → General → Danger Zone → Change visibility). Não afeta CI nem deploy.

## D-017 — Testes de banco com PGlite em vez de pgTAP · **Aceita**
As migrations reais rodam num Postgres em memória (`@electric-sql/pglite`) com um stub mínimo do Supabase (`auth.uid()`, papéis `anon`/`authenticated`). Os testes ficam em `tests/db` e rodam no `npm test` e no CI, sem Docker.
**Limite:** não substitui um teste no Supabase real (Auth, Storage, Realtime). Para isso, usar o projeto de staging antes do lançamento.

## D-018 — Chaves novas do Supabase · **Aceita**
Usar a chave publicável (`sb_publishable_...`) no app e a chave secreta (`sb_secret_...`) só no servidor, em vez das chaves legadas `anon`/`service_role`. As secretas podem ser revogadas individualmente.

## D-019 — Região do Supabase · **Proposta (reavaliar antes do lançamento)**
O projeto `zzyrperrbmbcnrtrcmkm` foi criado em East US (Ohio): o plano gratuito não ofereceu São Paulo. Impacto: latência maior e transferência internacional de dados (LGPD). Antes de haver dados de clientes, recriar em `sa-east-1` se a opção estiver disponível (migrations recriam tudo).

## D-020 — Protótipo navegável com dados fictícios · **Aceita**
`src/demo/*` simula catálogo, estoque, pedidos, BOX, assinatura, clube e o assistente, com estado no navegador (localStorage). As regras puras (`src/demo/logic.ts`) têm testes e servem de especificação para a versão real. Cada módulo será trocado pelo Supabase, um de cada vez, e `src/demo` some ao final.

## D-021 — Plano alimentar pode ir à Claude API, com salvaguardas · **Aceita (Paulo, 15/11/2026)**
Altera o SECURITY_AND_PRIVACY §3. Para a funcionalidade "Envie seu plano", o **arquivo** do plano (foto ou PDF) pode ser enviado à Claude API quando o titular dá consentimento específico para essa finalidade.
**Condições:** vai só o arquivo, sem nome, telefone ou endereço; modelo Sonnet (não Fable, que exige retenção de 30 dias); pedir retenção zero à Anthropic se a conta for elegível; a IA só transcreve e propõe itens, o cliente confirma um a um e só então as regras determinísticas do banco passam a filtrar; o arquivo original é apagado após a confirmação, salvo pedido do cliente; Anthropic listada como operadora na política de privacidade.
**Pendente antes de construir:** validação jurídica do termo de consentimento e da transferência internacional. Perfis de saúde e contatos continuam **fora** de qualquer prompt.

## D-022 — Ordem do roadmap revisada · **Aceita (Paulo, 15/11/2026)**
Vender primeiro; IA e saúde depois. Ordem: (1) fundação visual + PWA, (2) catálogo real + painel, (3) tela Hoje, (4) pedidos + entregas + Mercado Pago, (5) conta do cliente, políticas, backup e MFA → lançamento; depois Minha Casa, Envie seu plano, BOX e assinatura, notificações, assistente com IA, rastreabilidade, indicação e planejador. Detalhe no ROADMAP.

## D-023 — Direção visual: "Caderno da Chef" com navegação de app · **Aceita (Paulo, 15/11/2026)**
Editorial nas telas de conteúdo (serifada grande, papel creme, foto real) e gramática de app nas telas de compra (barra inferior no celular, listas, alvos de 44 px). Modo escuro opcional: o padrão é claro e a escolha fica no aparelho. O modo escuro troca os **valores** dos tokens em `[data-theme="dark"]`, sem classes `dark:` nos componentes.

## D-024 — Fonte do logo (Diavlo) não é servida pelo site · **Aceita**
A licença que veio com o logo permite uso comercial e incorporação em arquivos, mas **proíbe distribuir o arquivo da fonte online** sem autorização do autor (Jos Buivenga, exljbris). Servir a fonte como webfont é distribuí-la. O logotipo entra como imagem; títulos seguem em Fraunces. Reavaliar só com autorização por escrito do autor.

## D-025 — Nutricionistas parceiras sem comissão por produto · **Proposta (validar com CRN e advogado)**
O Código de Ética do CFN (Resolução 856/2026), segundo o resumo consultado, veda vincular marca à prescrição individual e receber vantagens de empresas do setor. Modelo de receita: mensalidade da profissional pela agenda ou assinatura premium do cliente. O plano cita alimentos, não produtos; o cruzamento com o catálogo é da plataforma, por regra determinística.

## D-026 — Catálogo em árvore de categorias, com canal · **Aceita (pedido do Paulo, 15/11/2026)**
As categorias de primeiro nível são as seções da loja. `categories.kind` diz o canal da árvore inteira: `loja` (carrinho) ou `encomendas` (página "Encomendas e Confraternizações", com pedido de orçamento). Subcategoria herda canal e área da mãe (trigger). Desativar uma categoria esconde a árvore inteira do visitante sem apagar nada. A árvore inicial usa os nomes informados pela Emkasa e está na migration 0006; produtos **não** foram criados (faltam preço, unidade e ficha).

## D-027 — Variedades são produtos dentro de uma subcategoria · **Proposta**
Cada sabor ou variedade (Blends Veganos, Almôndegas) é um produto próprio dentro da subcategoria. **Por quê:** sabores têm ingredientes diferentes, logo alergênicos, preço e estoque diferentes. Um seletor de sabor na página do produto pode vir depois, sem mudar o banco.

## D-028 — Produto "sob orçamento" · **Aceita**
`products.quote_only` permite ativar um produto sem preço fixo. Usado em Encomendas. Fora disso, produto ativo continua exigindo preço e categoria.

## D-029 — O painel grava por função SQL transacional · **Aceita**
`admin_save_product`, `admin_save_category`, `admin_save_ingredient`, `admin_save_campaign` e `admin_set_product_status` gravam tudo em uma transação e rodam com as permissões de quem chama (o RLS continua valendo). A Server Action só valida com Zod e chama a função. Operação cria rascunho simples; ficha técnica, rótulos, campanhas e publicação são da administração. Testes em `tests/db/catalog.test.ts`.

## D-030 — Grupos de filtro e rótulos incompatíveis · **Aceita (validar com responsável técnico)**
`allergens.filter_group` agrupa para os filtros "sem X": glúten cobre trigo, centeio, cevada e aveia; leite cobre lactose; castanhas cobre cada castanha listada. `diet_label_blockers` impede rótulo que contraria a ficha ("sem glúten" com trigo; "vegano" com leite ou ovos). Na loja, rótulo só aparece se aprovado, com a ficha de alergênicos validada e sem alergênico incompatível.

## D-031 — Demonstração só enquanto não houver produto real · **Aceita (implementada na 2b.3)**
A loja lê `v_store_catalog`. Sem nenhum produto ativo no banco, mostra os dados de demonstração; a partir do primeiro produto ativo, mostra só os reais. Nunca mistura os dois.

## D-032 — Formulários do painel enviam por `onSubmit` · **Aceita**
O React 19 limpa o formulário depois de uma `<form action>`. Num erro de validação a pessoa perderia o que digitou. Os formulários do painel chamam a Server Action por `onSubmit` + `startTransition`, e o servidor continua validando com Zod e com a função SQL. Preço é digitado em reais ("24,90") e convertido para centavos sem ponto flutuante (`parseBRLToCents`).

## D-033 — Fotos no Supabase Storage, convertidas para WebP · **Aceita**
Bucket público `produtos` (5 MB, só imagem). Só a administração envia, troca e apaga (RLS em `storage.objects`); o banco guarda só caminho, texto alternativo e tipo (`product_media`), e `admin_attach_media` confere que o arquivo existe. Upload: o navegador converte para WebP de até 1600 px antes de subir. Link: o servidor só baixa de domínios do GitHub (lista fechada, sem seguir redirecionamento, 20 MB, 20 s) e converte com `sharp`. Importação em lote casa nome de arquivo e produto e nunca escolhe sozinho em caso de dúvida. O assistente põe foto com confirmação e só responde "pronto" depois do banco confirmar.

## D-034 — Abertura 3D da home com three.js, só na vitrine · **Aceita (pedido do Paulo, 15/11/2026)**
A abertura da home vira um palco 3D: a salada no pote se monta com o scroll ("Monte do seu jeito", ingredientes que a pessoa tira e coloca) e depois entra o pote transparente da Farofa Nutritiva de Soja, com o rótulo e a textura tirados das fotos reais. Dependência nova: `three` (e `@types/three`), usada pura, sem React Three Fiber, porque a cena é uma só e assim o pacote fica menor. Regras: (1) o 3D existe **só** na abertura da home; loja, carrinho, checkout e painel continuam sem ele; (2) o código da cena é baixado depois que a página abriu (import dinâmico), então não pesa no primeiro carregamento; (3) sem JavaScript, sem WebGL, com economia de dados ligada ou em aparelho com pouca memória, a mesma seção aparece com texto e fotos reais; (4) aparelho lento perde sombra e resolução automaticamente; (5) "reduzir movimento" desliga a animação contínua. A salada é ilustração e está marcada como tal na tela: ingredientes reais, preços e disponibilidade continuam vindo só do catálogo. Arquivos em `src/components/loja/home-stage/`.

## D-035 — Campanha com página própria e visual próprio: Natal · **Aceita (pedido do Paulo, 15/11/2026)**
Cada campanha sazonal ganha uma página só dela, com identidade visual própria, e uma chamada na home. A primeira é `/natal`: abertura com árvore 3D interativa (girar, tocar nos enfeites, abrir os presentes, trocar as luzes, neve), contagem de dias até 25/12 e o cardápio. O conteúdo vem do catálogo, sem cadastro novo: as ceias são as categorias em destaque de Encomendas, e qualquer produto de Encomendas marcado com a campanha "Natal" no painel aparece na página, agrupado pela categoria dele. Sem prato cadastrado, a página mostra "Cardápio chegando" em vez de inventar. A chamada da home é leve (neve em canvas 2D, sem WebGL) e é ligada por `src/modules/campanhas/home-campaign.ts` até o painel controlar isso. A cena 3D segue as regras da D-034 (carrega depois, tem versão sem 3D, respeita "reduzir movimento"). Arquivos em `src/components/loja/natal/`.

## D-036 — Tela de carregamento e volta ao topo ao atualizar · **Aceita (pedido do Paulo, 16/11/2026)**
Ao entrar ou atualizar (F5), a loja mostra uma tela de carregamento com o logo no centro e três arcos girando nas cores da marca (verde, amarelo e laranja), e a página volta ao topo. A tela vem pronta no HTML e é controlada por um script mínimo dentro do próprio componente, sem esperar o React: fica no mínimo 1,2 s, some quando a página termina de carregar e, se o JavaScript falhar, o CSS a esconde sozinho em 7 s. Não aparece ao navegar entre páginas, só em carregamento completo. Vale para a loja; o painel não usa. Arquivo: `src/components/loja/splash-screen.tsx`.

Na mesma entrega: a árvore de Natal passou a ter ramos com agulhas, neve nos galhos, pinhas, bengalas e laços, e cada presente aberto revela uma ceia ou o botão de encomenda (D-035); na home, os potes ficam sobre uma tábua de madeira com sombra de verdade e o copo ganhou gotinhas de condensação (D-034).

## D-037 — Aviso de ofertas, contatos e origem do visitante · **Aceita (pedido do Paulo, 16/11/2026)**
A loja passa a captar contatos por um aviso que aparece uma vez (9 s depois de chegar ou ao rolar 35% da página; nunca no carrinho, checkout ou pedido). Até 30/11/2026 ele fala da Black Friday Emkasa; depois vira "Descontos e promoções" sozinho (data e textos em `src/modules/leads/popup-config.ts`). Fechar adia por 7 dias; cadastrar encerra.

Regras: (1) só grava com a caixa de consentimento marcada, e o texto aceito e a hora ficam guardados (LGPD); (2) o visitante grava pela função `capture_lead` e não lê nada; só owner e admin leem e apagam, e apagar fica na auditoria; (3) o mesmo e-mail atualiza o cadastro em vez de duplicar; (4) a origem do primeiro acesso (UTM, clique de anúncio do Google ou da Meta, site de origem, página de entrada) fica só no navegador da pessoa e só vai ao servidor junto com um cadastro que ela enviou. Painel: `/admin/leads` (Contatos), com exportação em CSV.

Fica de fora de propósito, para as próximas entregas: envio automático de cupom, pixels de anúncio e registro de visitas de quem não se cadastrou. Os três dependem de aviso de cookies com consentimento (ver PENDENCIAS).

## D-038 — Home em momentos: BOX na abertura, um 3D por etapa da jornada · **Aceita (decisão delegada pelo Paulo, 16/11/2026)**
A abertura deixava de combinar com o próprio botão: dizia "Montar meu BOX" e mostrava um pote de salada vazio, e a pessoa precisava rolar cinco telas presas no 3D antes de ver qualquer produto ou a chamada de Natal. Agora cada 3D aparece no ponto da página em que ajuda a vender: (1) abertura com a caixa do BOX se enchendo de frutas e verduras, ao lado do botão do BOX; (2) chamada da campanha; (3) como funciona; (4) Farofa em 3D abrindo as vitrines de produtos; (5) salada "Monte do seu jeito" depois das vitrines; depois Encomendas e o resto. O scroll volta a ser normal, sem tela presa. Cada cena é independente: só é baixada e criada quando chega perto da tela, anima quando aparece e para quando sai. Substitui o palco único da D-034; as regras de lá continuam (carrega depois, foto de reserva, aparelho fraco, "reduzir movimento").

## D-039 — SEO de base, sem atalhos · **Aceita (16/11/2026)**
Entraram: endereço canônico e metadados de compartilhamento, dados estruturados (schema.org) da empresa na home e de cada produto real na página dele, `sitemap.xml` gerado do catálogo e `robots.txt` liberando a loja e fechando painel, carrinho, checkout, pedido e Minha Casa. Produto de demonstração fica fora do sitemap, sem dados estruturados e marcado para não indexar; oferta com preço só aparece em produto à venda. Não entra texto escondido nem lista de palavras-chave: o Google trata como spam. O endereço do site vem de `NEXT_PUBLIC_SITE_URL` ou, na falta, do endereço de produção da Vercel.

## D-040 — O scroll conduz a salada e a Farofa, sem prender a tela · **Aceita (pedido do Paulo, 16/11/2026)**
Na D-038 as cenas passaram a andar sozinhas ao entrar na tela, e o Paulo sentiu falta de o movimento acompanhar o scroll. Agora a salada se monta e a Farofa abre conforme a seção sobe na tela (do momento em que desponta embaixo até chegar ao meio), e desmontam ao rolar de volta. A tela continua rolando normalmente: não há trecho preso. A caixa do BOX segue enchendo sozinha, porque já abre a página visível, e gira um pouco conforme a pessoa rola. A salada trocou de lugar com a Farofa: fica antes das vitrines, e a Farofa depois delas.

## D-041 — Abertura com vídeo real da horta ao prato · **Aceita (pedido do Paulo, 16/11/2026)**
A caixa do BOX em 3D saiu da abertura: o Paulo quer a página com mais cara de coisa natural e enviou um vídeo (horta, colheita, lavagem, preparo e prato). A abertura passa a ser esse vídeo atrás do texto, sem som e em laço. Do vídeo de 69 s foi montado um laço de 15 s com as cinco cenas e transição suave, em três tamanhos: celular (recorte vertical, 1,5 MB), 720p (2,9 MB) e 1080p (5,2 MB, só em telas largas). Regras: a primeira imagem aparece na hora e o vídeo entra quando carrega; fora da tela ele pausa; há botão de pausar; com "reduzir movimento" ou economia de dados fica só a imagem. GIF não é usado: pesa dezenas de vezes mais e tem qualidade pior. O 3D continua na salada e na Farofa (D-040); o código da caixa do BOX ficou guardado na cena para a página do BOX. Arquivos em `public/video/` e `src/components/loja/hero-video.tsx`.

## D-042 — Conta do cliente e endereços da família · **Aceita (pedido do Paulo, 16/11/2026)**
A loja passa a ter conta de cliente: criar conta com e-mail e senha, entrar, pedir senha nova, alterar nome, celular e a opção de receber ofertas, e cadastrar endereços. A conta guarda até 10 endereços, cada um com um nome dado pela pessoa (casa, trabalho, casa da mãe, do pai, do filho) e quem recebe; um deles é o principal. O CEP preenche rua, bairro, cidade e estado (ViaCEP, gratuito) e a pessoa ajusta à mão. Tudo fica no topo da Minha Casa; o restante daquela página continua demonstração.

Segurança: cada pessoa lê e altera só a própria conta e os próprios endereços (RLS); owner e admin leem; operação e atendimento não; o e-mail da conta vem do login e a pessoa não consegue trocá-lo pela tabela. Abrir o cadastro não expõe nada novo do catálogo: as regras que liberam leitura a "qualquer logado" já eram públicas. Cliente logado que tentar abrir o painel cai na tela "sem acesso", como qualquer usuário sem papel. As mensagens de cadastro e de senha não revelam se um e-mail já tem conta. Painel: `/admin/clientes`.

Depende de duas configurações no Supabase que só o Paulo faz: abrir o cadastro com confirmação de e-mail e cadastrar um remetente próprio. Sem a primeira, a tela mostra "O cadastro ainda não está aberto".

## D-043 — Família da conta e dado de saúde só do dono · **Aceita (pedido do Paulo, 16/11/2026)**
A conta passa a guardar as pessoas da casa (até 12): nome ou apelido, quem é, ano de nascimento, o que gosta e não gosta, dieta, o que não pode comer (da lista oficial de alergênicos) e objetivo alimentar. Fica na Minha Casa, acima dos endereços.

Dieta, alergia e objetivo são dado pessoal sensível (LGPD art. 11), e muitas vezes de criança. Regras, conferidas pelo banco: (1) só entram com autorização registrada (texto aceito e data na tabela `consents`), pedida no próprio formulário na primeira vez; (2) **só o dono da conta lê**: não existe regra de leitura para a equipe, nem para owner; (3) retirar a autorização apaga dieta, alergias e objetivo de todos na hora e mantém nomes e gostos; (4) nada disso vai para IA nem para marketing. As tabelas ficam no schema `public` com RLS só-do-dono, e não no schema `private` que o SECURITY_AND_PRIVACY previa: no `private` cada leitura precisaria de uma função com privilégio elevado, o que aumenta a superfície sem ganho, já que quem lê é sempre a própria pessoa logada.

Guarda-se o ano de nascimento em vez da idade (a idade muda sozinha). Peso não é coletado: sem uso definido, seria dado de saúde guardado à toa.

## D-044 — "Serve para a minha casa?": a loja confere cada produto com a família · **Aceita (16/11/2026)**
Os perfis da D-043 passam a trabalhar. Para quem está logado e cadastrou a família: na página do produto, o "Raio-X da sua casa" mostra, pessoa por pessoa, se o produto serve, não serve ou está em dúvida, com o motivo; na loja, cada produto real ganha um selo e há um filtro "Só o que serve para a minha casa".

Quem decide é o banco (`household_fit`), com regra fixa pela ficha do produto, nunca IA: (1) contém ou **pode conter** algo que a pessoa não pode: não serve; (2) a pessoa tem restrição e a ficha de alergênicos ainda não foi validada: dúvida, nunca "serve"; (3) a dieta só conta como atendida com selo aprovado (vegano atende vegetariana). Alergênicos que andam juntos são cruzados nos dois sentidos pela tabela `allergen_groups`: glúten com trigo, centeio, cevada e aveia; castanhas com cada castanha. Item de demonstração não recebe selo e sai do filtro, porque não tem ficha de verdade. "Gosta" e "não gosta" ainda não entram na conta. O resultado é só da própria conta: a equipe não vê.

## D-045 — Aviso de cookies com consentimento por grupo · **Aceita (16/11/2026)**
A loja passa a pedir a escolha de cookies antes de qualquer medição ou anúncio. Três grupos: **necessários** (login, carrinho, tema e a própria escolha; sempre ligados), **medição** (registro de visitas e funil) e **anúncios** (Google Ads e Meta Ads). "Só os necessários" tem o mesmo peso visual de "Aceitar todos", e "Escolher o que permitir" abre um interruptor por grupo, como pede o guia de cookies da ANPD.

Regras: (1) a escolha fica no cookie próprio `emk_consent` (versão, data e os dois grupos), para o servidor também poder conferir antes de registrar algo; (2) vale por 6 meses e volta a ser pedida se a versão dos textos mudar; (3) sem escolha, a resposta é "não" para medição e anúncios (`allows()` em `src/modules/consent/cookies.ts`); (4) o link "Preferências de cookies" no rodapé reabre o painel a qualquer momento. O aviso fica embaixo, acima da barra do celular, sem bloquear a página, e o aviso de ofertas (D-037) só aparece alguns segundos depois da escolha, para os dois nunca ficarem juntos na tela. Hoje nada usa medição nem anúncios: o aviso destrava o registro de visitas e os pixels das próximas entregas, que devem consultar `allows()` antes de rodar.

## D-046 — BOX com a família da conta e caixa 3D no topo · **Aceita (16/11/2026)**
Quem está logado monta o BOX com as pessoas cadastradas na Minha Casa (D-043), em vez dos perfis de demonstração do navegador; quem não está logado continua com o editor de demonstração. A conversão é regra fixa (`src/modules/familia/box-profile.ts`), nunca IA: alergias são cruzadas pelos mesmos grupos do banco (glúten com trigo, centeio, cevada e aveia; castanhas com cada castanha), a dieta vem do cadastro e "não gosta" casa com o nome do item sem acento, maiúscula ou plural. Sem a autorização de saúde, alergias e dieta já estão apagadas no banco, e a página avisa que o BOX confere só o que cada um não gosta. Os itens e preços do BOX continuam de demonstração até a composição real ser informada (PENDENCIAS).

O topo da página do BOX passou a mostrar a caixa de madeira em 3D enchendo de frutas e verduras (a cena guardada na D-041), com as mesmas regras das outras cenas: carrega depois, foto de reserva, aparelho fraco e "reduzir movimento".

## D-047 — Registro de visitas e funil, só com permissão de medição · **Aceita (17/11/2026)**
A loja registra páginas vistas, produtos postos e tirados do carrinho, pedido feito e cadastro de ofertas, para o painel mostrar quem visitou, quando, de onde veio, até onde chegou e onde desistiu. Só grava quem aceitou "Medição" no aviso de cookies (D-045): o navegador confere antes de enviar e a rota `/api/t` confere o cookie de novo no servidor. Não guardamos IP nem nome do aparelho; a pessoa é um código aleatório do navegador, apagado quando ela retira a permissão. Hora e conta logada vêm do banco (`track_events`), nunca do navegador. Robôs e pré-visualizações de link não contam. Eventos passam de 13 meses e são apagados sozinhos. Só o dono lê (`site_events` e `traffic_report`); nem a administração vê. Carrinho abandonado = pôs no carrinho, não pediu e está parado há 1 hora. Enquanto carrinho e pedido forem demonstração, o funil mostra o comportamento real das pessoas, mas o pedido final é simulado. Visitas da equipe na loja também contam.

## D-048 — Painel por papel: o dono vê tudo, a administração vê a operação · **Aceita (17/11/2026)**
O menu do painel mostra a cada pessoa só o que o papel dela pode abrir, e cada página continua conferindo o papel no servidor. Dono (Paulo): tudo, mais "Tráfego" (Radar da loja) e o resumo do radar no início. Administração (mãe do Paulo): pedidos, produtos, fotos, categorias, ingredientes, campanhas, clientes, contatos e configurações, sem tráfego. Operação: hoje, pedidos e produtos. Atendimento: hoje, pedidos e assistente. Uma tela de financeiro para a administração entra junto com os pedidos de verdade (hoje os valores são de demonstração).

## D-049 — Chef Emkasa: a Chef em casa, por pedido de proposta · **Aceita (18/11/2026)**
Página própria em `/chef-emkasa`, no clima da cozinha (carvão, âmbar e o anel dourado da marca), com a foto da Chef Angela, mesa posta em 3D (tampa de inox que se levanta, vapor, anel dourado) e chamada na home, no menu e no sitemap. Três formatos, tirados do estudo de mercado: **Ocasião** (jantar ou almoço especial), **Semana** (comida dos próximos dias porcionada nas embalagens da Emkasa) e **Assinatura Semana**. Atende só Aracaju por enquanto; o Rio vem depois.

Como preço, agenda, bairros e quem compra os ingredientes ainda não foram definidos, a página **não vende**: ela recebe um **pedido de proposta** (`chef_requests`, função `request_chef`), e a equipe responde pelo WhatsApp. Owner e admin veem e acompanham os pedidos em Painel → Chef Emkasa (andamento e anotação interna, com auditoria); operação e atendimento não veem. Alergias e restrições escritas no pedido são dado de saúde: só entram com a autorização marcada, que o banco confere e registra a hora. Limite de 3 pedidos em aberto por telefone. Quando as regras do serviço forem definidas, entram agenda, área atendida, preços e o pedido usando a família da Minha Casa.

## D-050 — Vídeo na abertura das páginas de campanha e serviço · **Aceita (18/11/2026)**
Toda página especial pode abrir com vídeo, como a home (D-041). O comportamento fica num componente só, `VideoBackdrop`: capa imediata, vídeo em laço e sem som, três versões (`-mobile` em pé 720x1280, `-720`, `-1080`, todas a 25 quadros por segundo), pausa fora da tela, botão de pausar, e só a capa para quem pede menos movimento ou economia de dados. O 3D da página continua, numa seção logo abaixo da abertura. Primeiro uso: Chef Emkasa (mãos de chef montando uma salada, laço de 6,7 s com a emenda dissolvida). O Natal recebe o mesmo tratamento quando o vídeo dele chegar.

## D-051 — Faixa de novidades, menu agrupado, compartilhar e Chef sem 3D · **Aceita (18/11/2026)**
- **Faixa do topo:** a faixa fixa de "loja em teste" virou uma faixa que passa devagar com as novidades (Natal, Chef Emkasa, Black Friday, BOX). Para quando o mouse ou o foco estão nela; fica parada para quem pede menos movimento. O aviso de demonstração continua como uma das mensagens enquanto a loja não vende de verdade, e os selos DEMO e EM BREVE seguem nos produtos. A Black Friday abre o aviso de ofertas (cadastro de contato) e some sozinha depois de 30/11; nenhum texto promete desconto ou preço, porque isso ainda não foi definido.
- **Menu:** o topo mostra só o essencial (Loja, BOX, Chef em casa, Encomendas). O resto fica agrupado num painel único: "Explorar" no computador e "Menu" no celular, com Comprar, Serviços, Aprender e Sua conta. A barra de baixo do celular continua igual.
- **Compartilhar:** botão no produto, no Natal e no Chef Emkasa. No celular usa o compartilhamento do próprio aparelho; no computador, WhatsApp, Facebook e copiar link. O link leva a origem "compartilhar", que aparece no Radar da loja.
- **Chef Emkasa sem 3D:** a mesa posta em 3D saiu da página a pedido do Paulo; a abertura em vídeo (D-050) ficou.

## D-052 — Cantos mais arredondados no site todo · **Aceita (20/11/2026)**
Sugestão de um amigo do Paulo (designer de produto): componentes com bordas arredondadas passam mais confiança. As duas medidas centrais subiram: `--radius-control` de 6 para 14 px (botões, campos, menus) e `--radius-media` de 12 para 22 px (cartões e fotos). Etiquetas como DEMO, EM BREVE, Esgotado e os selos dos produtos viraram pílulas. Componentes novos usam sempre essas duas medidas ou `rounded-full`, nunca um canto fixo pequeno.

## D-053 — Natal com a mesa de Natal em movimento · **Aceita (26/11/2026)**
A foto da mesa de Natal enviada pelo Paulo virou o rosto da campanha. Na página `/natal`, um vídeo feito da própria foto abre a página: no computador, uma aproximação lenta e contínua da mesa; no celular, o quadro passeia do peru até o bolo e volta (laço de 14 s, `VideoBackdrop`, D-050). A árvore 3D com os presentes desceu para logo abaixo da abertura. Na home, o destaque de Natal ganhou a foto como fundo, com zoom lento em CSS (sem vídeo, para não pesar), a neve que desvia do dedo, o varal de luzes e a contagem de dias para o Natal. As duas levam "Imagem ilustrativa", porque a foto mostra pratos que podem não estar no cardápio real.

## D-054 — Cardápio de Natal com fotos e "Em breve mais opções" · **Aceita (26/11/2026)**
Oito pratos de Natal entraram na página `/natal`, logo abaixo da árvore, com foto, nome, descrição e rendimento: peru recheado com farofa natalina, lombo de bacalhau, bolinho de bacalhau, quiches de bacalhau, de brie com damasco e de cogumelos, salada de grão-de-bico com bacalhau e arroz natalino. Nomes e descrições vêm do cardápio de Natal da outra empresa do Paulo; os preços de lá (Rio) não foram copiados, então cada prato mostra "Preço sob consulta" e o botão "Quero este" abre o WhatsApp com o nome do prato. A lista fica em código (`src/modules/natal/menu.ts`) e não no banco, porque o banco ainda não tem produtos e um cadastro parcial esconderia a demonstração da loja. Abaixo dos pratos, o destaque "Em breve mais opções" convida a deixar o contato para receber o cardápio completo; o cadastro usa o mesmo fluxo de contatos (consentimento gravado) com a campanha "natal", que aparece como "Cardápio de Natal" no painel. Nenhum alergênico é deduzido da lista: são confirmados no pedido.

## D-055 — Natal completo: combos, filtros, carrinho para tudo e "monte seu combo" · **Aceita (30/11/2026)**
O cardápio de Natal passou a ter 18 itens em seis grupos filtráveis na página `/natal` (Combos para 6, Pratos principais, Entradas e quiches, Saladas e acompanhamentos, Farofas especiais, Sobremesas). Os seis combos para 6 pessoas e as duas farofas têm os preços informados pelo Paulo; pudim, pavê e os oito pratos avulsos ficam com "Preço a definir". Prazo final: 23 de dezembro. Regra do cardápio, protegida por teste: sem camarão, peixe de couro, carne suína ou macarrão com queijo.

Cada item virou produto da loja (`src/modules/natal/catalog.ts`, juntado ao catálogo em `getStoreCatalog`), com página própria e botão de carrinho. A partir de agora todo produto do site pode ir para o carrinho: o que não tem preço (ou está "em breve") entra com o valor "a confirmar", e o carrinho e o checkout avisam que o total final é confirmado antes da entrega. O WhatsApp vira opção secundária ("Prefere conversar?").

"Monte seu combo": com 3 pratos individuais de Natal diferentes no carrinho (combos prontos não contam), esses pratos ganham 5% de desconto, aplicado no carrinho, no checkout e no pedido (`natalCombo`, com testes). Itens sem preço contam para o mínimo, mas o desconto só incide sobre o que já tem preço. A página de cada prato mostra "Combina com" (três sugestões com botão rápido) e a barra de progresso do combo; a página de um combo mostra o que vem nele e sugere completar a mesa com farofa ou sobremesa.

Itens sem foto mostram um quadro vinho com estrela dourada e "Foto em breve" até a foto chegar. As fotos dos combos geradas no Canva entram num próximo patch, porque o ambiente de desenvolvimento não baixa arquivos do Canva.

## D-056 — Horta e Naturais com os 32 itens reais e as categorias do Paulo · **Aceita (02/12/2026)**
A seção Horta e Naturais passou a ter os 32 itens informados pelo Paulo (também a base do BOX Orgânico), em cinco categorias: Raízes, tubérculos e derivados; Verduras, legumes e temperos; Frutas; Frutas e produtos especiais; Grãos, sementes e leguminosas. A migration `20261202001400_horta_categories.sql` renomeia as duas subcategorias antigas mantendo o slug (só se o nome ainda for o original) e cria as duas novas. Os itens ficam em código (`src/modules/horta/catalog.ts`, juntados ao catálogo em `getStoreCatalog`), como o Natal, porque o banco ainda não tem produtos. Todos entram no carrinho com "Preço a definir" e "Medida a confirmar"; nenhum preço, medida ou foto foi inventado. Os 10 itens fictícios de horta da demonstração saíram da loja (continuam só dentro do montador do BOX, que ainda é demonstração). Alergênicos ficam "em revisão" (o amendoim, por exemplo), sem decisão automática.

## D-057 — Fotos sem perda de qualidade · **Aceita (02/12/2026)**
As fotos estavam sendo comprimidas duas vezes: na conversão para WebP (reduzidas e com qualidade 78) e de novo pelo otimizador de imagens do Next (qualidade padrão 75), o que borrava as fotos dos pratos na página do produto. Agora as fotos entram no tamanho original enviado, com qualidade 90 a 92 na conversão, e as fotos de produto, do Natal, a capa da ceia e a foto da Chef são servidas com `quality={90}` (liberado em `images.qualities`). Fotos novas devem vir no maior tamanho possível (de preferência 1600 px ou mais no lado maior). O vídeo do Natal foi feito a partir de uma imagem de 1536 px ampliada, então tem um limite de nitidez que só uma imagem maior resolve.

## D-058 — Rodapé completo · **Aceita (02/12/2026)**
O rodapé passou a mostrar todas as áreas do site em três grupos (Comprar: Loja, Natal, Encomendas, BOX, Carrinho; Serviços: Chef em casa, Receitas, Escola, Clube; Sua conta: Minha Casa, Painel da equipe, Preferências de cookies), a área atendida (Aracaju, SE), o botão do WhatsApp oficial quando ele estiver cadastrado nas configurações, e uma linha final com direitos e o aviso de alergênicos. O espaço acima do rodapé caiu de 96 para 64 px, e a página de Natal estende o fundo escuro até o rodapé, sem a faixa vazia. CNPJ e endereço entram quando forem informados. O Instagram oficial (@emkasagourmet) entrou em 02/12/2026, no rodapé e nos dados estruturados (`sameAs`).

## D-059 — "Enviar pedido para a Emkasa": carrinho vira pedido, no sistema e no WhatsApp · **Aceita (03/12/2026)**
Enquanto não há pagamento online, o carrinho termina em "Enviar pedido para a Emkasa", sem cobrança. A pessoa informa nome, WhatsApp, entrega (com bairro) ou retirada, data desejada (opcional), e-mail e observações (opcionais). O pedido é gravado na tabela `order_requests` (migration `20261203001500`) pela função `send_order` (security definer, para visitante e cliente logado), que confere itens, bairro, data e limita 5 pedidos novos por telefone. Os nomes e preços são montados no servidor a partir do catálogo, nunca do navegador; item de demonstração, "em breve" ou sem preço vai como "a confirmar", e o desconto de 5% do "monte seu combo" de Natal entra no pedido. A pessoa recebe um código (ex.: EMK-3F9A1C), o carrinho é esvaziado e aparece o botão "Mandar o pedido no WhatsApp também", com o mesmo resumo pronto, para o número oficial cadastrado nas configurações. No painel, Pedidos (owner e admin) mostra os pedidos reais com itens, totais, entrega, observações, botão para responder no WhatsApp e o andamento (Novo, Em conversa, Confirmado, Pago, Entregue, Cancelado) com anotação interna; o quadro de demonstração ficou recolhido abaixo. Leitura só para owner e admin, e a pessoa logada vê os próprios pedidos; a equipe só altera andamento e anotação, e tudo é auditado. Alergias não têm campo próprio: o formulário orienta a falar com a equipe no WhatsApp. O pagamento online (Mercado Pago) entra depois, como um segundo botão.

## D-060 — Revisão para divulgar o Natal · **Aceita (03/12/2026)**
- Corrigido erro grave: o rodapé novo (D-058) buscava o WhatsApp sem `Suspense`, e as páginas que montam na hora (produtos de Natal e da Horta, BOX) caíam em "This page couldn't load". A busca agora fica num bloco próprio com `Suspense`.
- A árvore 3D saiu da página de Natal (pedido do Paulo). No lugar, três destaques: combos para 6 a partir de R$ 450, monte seu combo com 5% e prazo até 23/12. Os arquivos da árvore foram apagados.
- Sem WhatsApp cadastrado, os botões de encomenda do Natal levam ao cardápio ("Montar minha ceia") em vez de "Encomendas abrem em breve".
- A faixa do topo deixou de dizer que nada está à venda: agora explica como comprar (montar o carrinho, enviar o pedido e confirmar pelo WhatsApp).
- O aviso de cadastro que aparece na tela fala do Natal até 23/12 ("Receba o cardápio de Natal completo", campanha `natal`); depois volta ao convite geral.
- O formulário do Chef Emkasa (fundo creme fixo) ficava ilegível no modo escuro; agora usa `.force-light`, que devolve os tokens claros dentro do cartão.
- A página de Natal ganhou prévia própria ao compartilhar no WhatsApp e no Instagram (`/fotos/og-natal.jpg`, 1200×630).

## D-061 — "Lista de interesses" no lugar de "carrinho" · **Aceita (03/12/2026)**
Pedido do Paulo: a pessoa precisa entender que adiciona itens à sua lista de interesses e envia uma solicitação para a equipe, sem pagar no site. O carrinho passou a se chamar "Minha lista" (cabeçalho, menu, rodapé) e a página `/carrinho` virou "Minha lista de interesses", com uma explicação no topo. Os botões viraram "Adicionar à minha lista" / "Adicionar à lista", o envio virou "Enviar solicitação para a equipe" e a confirmação "Recebemos a sua solicitação EMK-…". A faixa do topo, o Natal, o BOX e as receitas usam a mesma linguagem. O endereço `/carrinho`, os nomes internos e o painel de tráfego não mudaram. No painel, a tela de Pedidos passou a se chamar "Solicitações do site".

O WhatsApp oficial (+55 79 3021-4868) foi cadastrado em `settings.whatsapp_number` em 03/12/2026: com ele aparecem os botões de WhatsApp do site, inclusive "Mandar a lista no WhatsApp também" depois do envio.

## D-062 — Fotos para todos os itens sem foto própria · **Aceita (07/12/2026)**
Pedido do Paulo: tudo com foto, escolhendo as que menos parecem "foto de internet", em estilo artesanal (colhido na hora, feira, no pé). Foram escolhidas uma a uma no Unsplash (licença gratuita para uso comercial, sem obrigação de crédito), conferidas em folha de contato, descartando fundo branco de estúdio e foto que não mostrava o item (ex.: acelga no lugar de couve, carne crua no lugar de medalhão). Ficam em `src/lib/stock-photos.ts`: os 32 itens da Horta e 8 do Natal (4 combos que estavam só no Canva, tilápia, bacalhau, pudim e pavê). A Farofa Natalina usa a foto real da farofa da Emkasa. As fotos são servidas pelo otimizador do Next a partir de `images.unsplash.com` (liberado em `images.remotePatterns`). Todas são ilustrativas e devem ser trocadas pelas fotos da Emkasa quando chegarem; o texto alternativo da Horta diz "imagem ilustrativa".

## D-063 — Pronto para abrir: voltar, "Adicionar à lista" em tudo, "Como pedir" e Escola com inscrição · **Aceita (07/12/2026)**
- Botão "Voltar" em todas as páginas da loja menos a inicial (`BackBar`, no layout): volta no histórico quando a pessoa veio de dentro do site; quando chegou por link direto, leva à página de cima (produto de Natal → cardápio de Natal, Horta → seção da Horta, produto → Loja, receita → Receitas).
- Todo cartão de produto (Loja, Encomendas, Horta) ganhou o botão "Adicionar à lista", igual ao do Natal, sem precisar abrir o produto.
- O aviso de ofertas deu lugar ao aviso "Como pedir" (`HowToOrder`): três passos (monte sua lista, envie a solicitação, a equipe fala com você pelo WhatsApp e combina o pagamento), lembrete do Natal e atalhos para o Natal e a Loja. Aparece uma vez por pessoa, depois da escolha de cookies e fora das telas de pedido; reabre pela faixa do topo, pelo rodapé ("Como pedir?") e pela página da lista. O cadastro de contatos continua no "Em breve mais opções" do Natal.
- Escola: os cursos deixaram de ser demonstração. Cada um tem "Quero me inscrever", que coloca o curso na lista de interesses; a inscrição chega para a equipe na solicitação, como "Curso: …", com "valor e datas a confirmar". Os preços fictícios saíram.
- Os produtos da casa que estavam "Em breve" perderam o selo: são pedidos pela lista, com preço e ficha confirmados pela equipe.

## D-064 — Refeições da Chef com cardápio aprovado pela cliente · **Aceita (07/12/2026)**

- Preço R$ 35,00 por refeição (informado pelo Paulo), venda a partir de 10, de 5 em 5 (10, 15, 20…).
- A cliente pede em `/refeicoes` (quantidade, gostos, restrições com autorização). Nada é cobrado no pedido.
- A equipe monta o cardápio em `/admin/refeicoes`: grupos livres (Proteína, Carboidrato, Legumes de partida; pode criar outros), opções uma por linha e quantas opções diferentes de cada grupo a cliente escolhe a cada 10 refeições (o limite cresce com a quantidade, arredondando para cima).
- "Enviar para a cliente aprovar" muda o status para `enviado`. A cliente vê a faixa "Cardápio pendente de aprovação" no topo do site e em Minha Casa quando está logada; a equipe também manda o link direto `/cardapio/<token>` pelo WhatsApp.
- A cliente monta as combinações e aprova; o banco confere total, opções válidas e limites (`approve_meal_plan`). A equipe não altera a escolha aprovada.
- Restrições: só owner/admin leem, exigem consentimento (mesmo padrão do Chef Emkasa) e nunca vão para IA nem anúncios. Segurança de alergênicos continua na ficha técnica, não na escolha.
- Tabela `meal_plans` com RLS, auditoria e colunas que a equipe pode alterar limitadas (menu, status, anotação, preço, envio).

## D-065 — Salada no pote e Blends veganos fecham no WhatsApp · **Aceita (07/12/2026)**

- Só a Salada no pote (`salada-no-pote`) e os Blends veganos (`blend-*`) não vão para a lista, porque têm vários sabores. O botão é "Receber cardápio de saladas" / "Receber cardápio de blends", que abre o WhatsApp da Emkasa com a mensagem pedindo o cardápio disponível (rota `/whatsapp/saladas` ou `/whatsapp/blends`, com o número das configurações). A venda fecha no WhatsApp.
- Todo o resto (inclusive Salada Margarita) segue normal: "Adicionar à lista" e envio da solicitação no final.
- O botão aparece no cartão da vitrine, na página do produto e, para saladas, na seção "Salada no pote" da home.

## D-066 — Auditoria completa de 07/12/2026: correções · **Aceita (07/12/2026)**

- Foto que "piscava": nas seções 3D (BOX, Salada no pote, Farofa) a foto de reserva aparecia enquanto o 3D carregava. Na página do BOX ela é a foto da salada. Agora a foto só aparece quando o aparelho não roda 3D ou a cena falha.
- Tema escuro: a faixa de avisos do topo ficava ilegível (texto amarelo em fundo claro). Ela passa a ter cores fixas.
- Página "não encontrada" própria em pt-BR (antes era a padrão, em inglês, branca no modo escuro). O botão de cardápio no WhatsApp sem número cadastrado volta para a Loja (antes ia para /contato, que não existe).
- Página /privacidade (LGPD), com link no rodapé e no aviso de cookies. Precisa de revisão jurídica e dos dados da empresa (ver PENDENCIAS).
- Painel: quadro "O que precisa de você" no topo do Início, com números reais (listas novas, refeições para montar e aprovadas, Chef em casa).
- Banco (migration 0017): o visitante não escreve direto em nenhuma tabela (só pelas funções próprias); TRUNCATE sai de todos os papéis do site; a função de gatilho `customers_fill_email` sai da API; índices nas chaves de usuário.
- Privacidade: a cliente logada deixou de ler a linha inteira dos próprios pedidos, Chef e refeições, porque ela trazia a anotação interna da equipe. A Minha Casa usa `my_meal_plans()`, que entrega só código, link, situação e quantidade.

## D-067 — Aviso de cookies compacto e painel com números reais · **Aceita (07/12/2026)**

- Aviso de cookies no celular: de cerca de meia tela para uma faixa de ~125 px (texto curto, "Saiba mais · Escolher" na mesma linha, dois botões). No computador continua com título. "Escolher" abre as chaves como antes.
- Início do painel: saem faturamento, assinatura e pedidos de demonstração. Entram números reais do mês (solicitações, valor fechado = listas confirmadas/pagas/entregues + refeições aprovadas a R$ 35, unidades de refeições aprovadas, contatos novos) e as 6 últimas solicitações. Só owner e admin veem números; os atalhos levam para Pedidos e Refeições.

## D-068 — Natal: combos para 4 pessoas, novas fotos e ordem dos combos · **Aceita (14/12/2026)**

- Todos os combos de Natal passam a servir 4 pessoas (antes 6), com os mesmos preços (confirmado pelo Paulo). As farofas continuam como travessa para 6 pessoas até ele dizer o contrário.
- O Strogonoff de Frango vai para o fim da lista de combos (pedido do Paulo: dar preferência aos outros).
- Pratos principais sem peso no cartão (Peru Recheado e Lombo de Bacalhau).
- Fotos novas enviadas pelo Paulo: Tilápia ao Forno, Farofa Natalina, Strogonoff de Frango, Medalhão ao Molho Madeira (Natal); Laranja-lima, Laranja, Abacate, Jaca, Feijão-carioca, Fava e Feijão-preto (Horta, em `public/fotos/horta/`). A Horta aceita foto local ou Unsplash.

## D-069 — Natal: novos itens, preços e itens sem foto em formato de cardápio · **Aceita (15/12/2026)**

- Itens e preços informados pelo Paulo: 7 quiches novas (queijo e tomate seco, 3 queijos, soja e queijo, carne e queijo e frango a R$ 150; vegana de tomate seco e palmito e de verduras e castanha, vegana e sem glúten, a R$ 170), Frango à Parmegiana para 4 pessoas (R$ 200, prato principal) e farofas Natalina e Nutritiva em travessa para 10 pessoas a R$ 70.
- Quiches ganham seção própria ("Quiches"): fotos reais em faixa e todas as receitas em lista de cardápio (nome, preço, botão). Em qualquer seção, item sem foto aparece em lista abaixo dos cartões, sem foto de banco.

- 16/12/2026 (D-069, complemento): quiches de bacalhau, brie com damasco e cogumelos a R$ 170; todas as quiches no aro 26 (informado pelo Paulo).
- 16/12/2026 (D-068, complemento): saem os combos Vegetariano Especial e Strogonoff de Frango (pedido do Paulo). Combos a partir de R$ 540.

## D-070 — Integração com o Chama e Fecha · **Aceita (28/12/2026)**

- A lista enviada no carrinho continua salva em `order_requests` e também vai para o Chama e Fecha como solicitação "A confirmar". O código EMK evita pedido repetido. Se o envio falhar, nada muda para o cliente e o botão do painel reenvia as listas com situação "Novo".
- Painel → Configurações → "Atualizar catálogo" manda os produtos reais. Demonstração não vai. "Em breve", indisponível e Natal depois do prazo vão desligados. Produto sem preço vai sem valor, e o agente não informa preço.
- Alergênicos: a descrição enviada diz que quem confirma é a equipe.
- A chave fica só no servidor (`CHAMAEFECHA_API_KEY`). Sem ela, o site funciona como antes.
- O andamento do pedido é acompanhado no Chama e Fecha. A situação ainda não volta para o painel do site.

## D-071 — Painel como app e login com senha · **Aceita (30/12/2026)**

- O painel tem manifesto próprio (`public/painel.webmanifest`, escopo `/admin`) e ícone próprio. Quem instala a partir do painel ganha um app separado da loja.
- O manifesto fica fora de `/admin` porque o navegador o busca sem a sessão e receberia a tela de login.
- O login do painel aceita senha, além do link por e-mail. A equipe cria a senha em `/minha-casa/senha`, já logada, ou por "Esqueci a senha" em `/entrar`. O papel continua conferido no servidor e no banco.

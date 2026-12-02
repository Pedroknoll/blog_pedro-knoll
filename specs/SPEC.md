# Spec — Blog técnico estilo Hugging Face (Astro + marimo + Cloudflare)

Oct 6, 2026 · @Pedro Knoll · revisado em 02/12/2026

**Revisão 2 de 02/12/2026:** a T-142 muda o voto no Worker. O teto diário de 20 votos novos passa a contar a rede (o prefixo /48 do IPv6 ou o IPv4 inteiro), e cada /64 continua valendo um voto por post. O hash passa a HMAC-SHA-256 com o `VOTE_IP_SALT` como chave, sobre a chave do IP em grupos hex. O GET lê um total por post, na tabela `vote_totals`, e o POST recusa sem ler o corpo que vem sem `Content-Length` ou acima de 1 KB. Mudam o RF-25, o RNF-10, o RNF-11 e a árvore da §9.

**Revisão de 02/12/2026:** a T-141 registra no RNF-11 a guarda do voto: o hash fica sem prazo e o `VOTE_IP_SALT` não é trocado, para o RF-25 seguir valendo como um voto por par. Muda o RNF-11.

**Revisão de 01/12/2026:** a T-140 separa o preview da produção. O preview dos PRs passa a ser o Worker `blog-preview` (o `env.preview` do `wrangler.jsonc`), com o D1 `blog-votes-preview` e um `VOTE_IP_SALT` próprios, e o voto grava ali, para o autor testar o botão no preview. O job `preview` usa um token que só alcança esse Worker (escopo Specified Workers, papel Editor), e o `deploy` roda no GitHub Environment `production`, o único com o token de produção. O sal de produção fica só no Worker `blog`, que o mantém entre deploys, e sai do GitHub. O Worker `blog` deixa de ter Version URL (`preview_urls: false`). Mudam o ADR-04, o RF-25, o RNF-11 e a §10.

**Revisão 2 de 30/11/2026:** a T-138 põe a mensagem de sucesso no card da newsletter (RF-24). Com JavaScript, um script do próprio site envia o form por `fetch` a `https://app.kit.com/forms/10260766/subscriptions`, com `Accept: application/json` e sem credencial; medido na tarefa, o Kit responde 200 JSON com `access-control-allow-origin: *` e `status` `success` ou `failed`. No sucesso, a mensagem do site ocupa o card inteiro, na cor `success` (o verdete da BRAND); fora dele, ou sem JavaScript, fica o envio normal. O `connect-src` passa de `'self'` a `'self' https://app.kit.com` (RNF-06, aprovado pelo autor); o `form-action` não muda. Mudam o RF-24, o RNF-02, o RNF-06, a §10 e a §11.

**Revisão de 30/11/2026:** a T-116 entrega a newsletter no Kit (RF-24). O formulário do próprio site posta em `https://app.kit.com/forms/10260766/subscriptions`, sem o script do Kit, no post depois do apêndice e antes dos relacionados (pedido do autor, que muda a ordem da Q22 item 7) e na home depois das faixas; o Kit responde 302 para `https://app.kit.com/forms/success`, na mesma origem, medido na tarefa. O `form-action` passa de `'none'` a `https://app.kit.com` (RNF-06). A página `/inscricao-confirmada/` entra na árvore da §9, fora do sitemap. Mudam o RNF-06, a §9, a §10 e a §11.

**Revisão 4 de 27/11/2026:** a T-28 entrega os comentários pelo Giscus (RF-19). Pelas decisões do autor, sem as reações do giscus (o voto é o RF-25), o script é do próprio site, sem o `client.js` do giscus; a única origem nova da CSP é `frame-src https://giscus.app`, e o `script-src`, o `style-src` e o `check:js` não mudam. As discussões ficam na categoria `Comentários`, do tipo Announcement, com o slug do post como termo. O widget usa os temas embutidos `noborder_light` e `noborder_dark`. A seção fica depois dos relacionados. Mudam o RF-19, o RNF-06, a árvore da §9, a §10 e a §11. A forma está na BRAND §9.14.

**Revisão 3 de 27/11/2026:** a T-95 passa as fontes para arquivos locais em `src/assets/fonts/` (`fontProviders.local()`), com os mesmos bytes que o Fontsource 5.3.0 servia, e `/_astro/fonts/:file` ganha `Cache-Control: public, max-age=31536000, immutable` (RNF-01): o Astro nomeia a fonte local pelo hash do conteúdo, e não da URL. As faces, o preload, o `font-display` e os tetos de fontes não mudam. Mudam as fontes da §9 e o "Cache na edge" da §10.

**Revisão 2 de 27/11/2026:** a T-86 faz o Lighthouse medir só o que o PR pode ter mudado, a pedido do autor: com o diff só em pastas de post publicado, a home e esses posts, sem as fixtures; com qualquer outra mudança, tudo. As 5 execuções e os tetos do RNF-01 não mudam. Mudam o RNF-01, o RNF-14, a árvore da §9, os passos 5 e 8 da §10 e a §11.

**Revisão de 27/11/2026:** a T-136 dá reserva métrica às três famílias do KaTeX admitidas na T-89 (`KaTeX_Size1`, `KaTeX_Main-Bold` e `KaTeX_AMS-Regular`): `\sum` inline, `\mathbf` e `\mathbb` podem ficar no primeiro viewport sem deslocar o texto quando a fonte chega (RNF-01). Mudam a §9 e a descrição da `fixture-mdx`.

**Revisão 3 de 26/11/2026:** a pedido do autor, de `lg` em diante, o índice preso fica a 3rem do topo da tela (era 7,5rem), o mesmo respiro do bloco de voto e compartilhar até a borda de baixo (RF-26, BRAND §9.3). Feito no PR da T-117, fora do escopo dela.

**Revisão 2 de 26/11/2026:** a T-117 troca as referências por citações com tipo, a pedido do autor: o campo `references` vira `citations`, com tudo o que o post cita, direta ou indiretamente (como as menções do blog do Hugging Face), e um `type` obrigatório (`model`, `dataset`, `paper`, `article`, `course`, `video`); o `[@chave]` fica opcional e sai a falha `Referência não citada`; a lista sai agrupada por tipo, com o número contínuo pelos grupos. A faixa `sheet` de largura inteira sai: o apêndice e as citações ficam abaixo do corpo, na coluna do texto. Mudam o RF-04, a Q22 item 7 e a §6. A forma está na BRAND 1.43.

**Revisão de 26/11/2026:** a T-133 entrega a ordenação das listas inteiras (RF-02), com critérios, forma e URL decididos com o autor: um `select` nativo `Ordenar por` à direita do rótulo `/ LISTAGEM` em `/blog/`, `/artigos/`, `/prototipos/` e `/tags/<tag>/`, com `Mais recentes` (o padrão), `Mais antigos` e `Mais votados`, gravado em `?ordem=`; o autor tirou a ordem por tempo de leitura. Em `/mais-votados/`, a ordem é o ranking, sem controle. A forma está na BRAND 1.42.

**Revisão 5 de 25/11/2026:** a T-130 entrega o bloco de voto e compartilhar (RF-23) e absorve a T-115. Pelas decisões do autor, os quatro links ficam numa linha, em caixa normal, o bloco some ao voltar ao topo e o índice para 40 px acima dele no fim do texto; aparece também quando o fim do texto entra na tela, porque num post curto o filete do cabeçalho pode nunca sair; sem JavaScript, de `lg` em diante, fica logo abaixo do índice. Muda o RF-23. A forma está na BRAND 1.41.

**Revisão 4 de 25/11/2026:** a T-129 entrega o índice do post (RF-26). A pedido do autor, o topo do índice fica na altura do começo do texto, logo abaixo do filete do cabeçalho, e não na do primeiro h2; mudam o RF-26 e a Q23 item 9. Até a T-130, o voto fica abaixo do índice, na lateral. A forma está na BRAND 1.43.

**Revisão 3 de 25/11/2026:** a T-128 entrega o cabeçalho do post da Q23 item 5 e reescreve o RF-04 (decisão 1A): o título, a linha fina, a linha de metadados e as tags na coluna do texto, fechados por um filete em tinta; saem a tabela da lateral, o rótulo `/ ARTIGO` ou `/ PROTÓTIPO`, a linha Tipo só para leitor de tela e o título acima da lateral ao rolar. A forma está na BRAND 1.39.

**Revisão 2 de 25/11/2026:** a T-131 registra a Q24, pedido do autor: as listas inteiras (`/blog/`, `/artigos/`, `/prototipos/`, `/tags/<tag>/`) e `/mais-votados/` ganham uma lateral com o h1, a contagem e o filtro, e a lista fica sob o rótulo `/ LISTAGEM`; o item traz a data, o título, a descrição, o tempo de leitura e os votos (só com 1 ou mais), com a miniatura em `/prototipos/`, e substitui ali a Q23 item 3. A Comece aqui fica com o item de Recentes. Mudam a §2, o RF-02 e o RF-14. A forma está na BRAND 1.38.

**Revisão de 25/11/2026:** a T-126 registra a Q23, as decisões dos mockups da home e da página do post. Mudam agora a §2, a nota do RF-05, o RF-23 (voto e compartilhar num bloco da lateral), o RF-26 (índice do post, novo) e a §11. O RF-25 muda na T-127, o RF-01 na T-125, o RF-04 na T-128, e o RF-02, o RF-14 e a §6 na T-131 (decisão 1A). A forma está na BRAND 1.36.

**Revisão 3 de 24/11/2026:** a T-22 entrega a busca. O Pagefind 1.6.0 (Component UI, desde a 1.5) indexa só o corpo dos posts. O `script-src` do site todo inclui `'wasm-unsafe-eval'`. A forma está na BRAND §9.12.

**Revisão 2 de 24/11/2026:** a T-114 entrega `/comece-aqui/`. O texto é o MDX `src/content/comece-aqui.mdx`; as listas misturam posts publicados e links `https:` pelo `ReadingList`. A forma está na BRAND §9.15.

**Revisão de 24/11/2026:** a T-124 entrega o filtro por tag nas quatro listas, gravado em `?tag=`, e o total no `Todos` da home. A forma está na BRAND §9.2 e §9.12.

**Revisão de 23/11/2026:** a T-123 entrega as três faixas da home e as listas inteiras; saem a paginação, `/page/n/` e `/tipos/`. O `Todos` da home passa a mostrar o total da lista na T-124. A forma está na BRAND §9.2.

**Revisão 3 de 19/11/2026:** a T-120 tira `folio`, `level` e `featured` do schema. O `kind` passa a `article` e `prototype` (Artigo e Protótipo, slugs `artigos` e `prototipos`). O card fica sem fólio e sem nível, e a home sem destaque. De `lg` em diante, a lateral abre com `/ ARTIGO` ou `/ PROTÓTIPO` e a coluna do texto fica só com o filete, alinhado ao da lateral; abaixo de `lg`, o tipo é a primeira linha da tabela. O `updatedDate` continua no schema, no JSON-LD e no `og:updated_time`, e sai da lateral.

**Revisão 2 de 19/11/2026:** a T-119 grava a forma da Q22 na BRAND 1.29 (§0, §1, §4, §6, §7, §8, §9.1 a §9.3, §9.12 a §9.14, §10 e §11). O RF-15, o RF-16 e o RF-25 passam a apontar essa forma. O RF-01, o RF-02 e o RF-04 mudam com o código, na T-120 e na T-123.

**Revisão de 19/11/2026:** a T-118 registra a Q22; requisitos já entregues mudam com o código (decisão 1A), cada um na tarefa do handoff.

**Revisão 2 de 18/11/2026:** a T-109 registra a Q21, a revisão visual da Fase 4: as listas `/artigos/` e `/prototipos/`, as páginas de tema, a home sem destaque, o filtro só por tema, a busca nas listas, a rota `/comece-aqui/`, o fim do post e a imagem OG; a forma fica na BRAND (§7, §8, §9 e §11). Mudam a §2 e os critérios do RF-14, do RF-15, do RF-23 e do RF-24; o RF-01, o RF-02, o RF-04, o RF-12 e a §6 mudam com o código, na T-110 e na T-111.

**Revisão de 18/11/2026:** a T-106 registra a Q20, as decisões da Fase 4 depois do lançamento: o `kind` passa a Artigo e Protótipo, o tema vira campo obrigatório sem lista prévia, e entram a página "Comece aqui", o filtro, a busca com Pagefind, o compartilhar e a newsletter. Saem o link "Editar no GitHub", o embed de iframes e a reavaliação do modo inline; o i18n fica para a próxima fase. Mudam a §1, a §2, a §3, a §5, a §8 e a §9.

As revisões anteriores estão em `specs/arquivo/spec-revisoes-2026-11-10-a-2026-11-17.md` (da Revisão 5 de 10/11/2026 à Revisão 5 de 17/11/2026) e em `specs/arquivo/spec-revisoes-ate-2026-11-10.md` (até a Revisão 4 de 10/11/2026).

## 1. Visão geral

O produto é um blog técnico estático, no estilo do [Hugging Face Blog](https://huggingface.co/blog), em que cada post pode trazer visualizações interativas e cadernos marimo executáveis, abertos no molab, servido pela edge da Cloudflare com custo de hospedagem perto de zero.

Este documento é a fonte de verdade da implementação (spec-driven): cada requisito tem um ID, cada tarefa do roadmap aponta para IDs, e nenhuma feature entra no código sem estar aqui primeiro.

### Objetivos

- Publicar posts em Markdown/MDX com a mesma ergonomia de leitura do HF Blog: listagem em cards, página de post com os metadados ao lado do texto, autor, tags e data.
- Permitir que um post leve a um ou mais cadernos marimo executáveis, abertos no molab, sem servidor Python do blog.
- Permitir figuras estáticas e visualizações D3 em componentes Svelte: sem `client:*` a figura sai no HTML sem JavaScript; com `client:visible`, hidrata só quando visível.
- Deploy automático a cada push, com preview por pull request.

### Não-objetivos (v1)

- Posts da comunidade com login e comentários nativos (o HF tem; aqui fica para v2).
- CMS visual. A autoria é via Git.
- Execução de código Python no servidor ou GPU.
- Peças gráficas que não são o site (YouTube, rede, slide, certificado, pergaminho, adesivo).
- Manifesto PWA.

### Personas


| Persona    | Precisa de                                                     | Como mede sucesso                                              |
| ---------- | -------------------------------------------------------------- | -------------------------------------------------------------- |
| Leitor     | Ler rápido no celular, achar posts por tag, rodar o exemplo    | Página carrega em < 2 s em 4G; notebook roda sem instalar nada |
| Autor      | Escrever em Markdown e notebook, ver preview antes de publicar | Do `git push` ao preview em < 5 min                            |
| Mantenedor | Pouca manutenção, custo previsível                             | Build verde, US$ 0 de hospedagem no plano free                 |


### Métricas de sucesso

- Lighthouse ≥ 95 em Performance, Accessibility, Best Practices e SEO na home e em cada post publicado (RNF-01).
- JavaScript inicial ≤ 50 KB (gzip) em post sem islands.
- Caderno marimo interativo em ≤ 10 s em desktop banda larga, no molab (T-97: 6,9 s de mediana no `/wasm`).

## 2. Premissas e decisões em aberto

A spec parte de seis premissas; as respostas de 06/10, 09/10, 14/10, 22/10, 09/11, 10/11, 16/11, 17/11, 18/11, 19/11 e 25/11 já estão incorporadas, e nenhuma decisão segue em aberto.

### Premissas assumidas


| #   | Premissa                                                                              | Por quê                                                                                                                                             | Se estiver errada                              |
| --- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| P1  | Site 100% estático (`output: 'static'`), sem adapter SSR                              | Blog não precisa de render por request; custo zero e cache total                                                                                    | Adicionar `@astrojs/cloudflare` (ADR-05)       |
| P2  | Hospedar em **Cloudflare Workers com Static Assets**, não em Pages                    | A [doc do Astro](https://docs.astro.build/en/guides/deploy/cloudflare) e a Cloudflare recomendam Workers para projetos novos; Pages segue suportado | Trocar só o passo de deploy; o build é o mesmo |
| P3  | Svelte é a camada de **UI interativa** (islands); as content collections são do Astro | Content collections são um recurso nativo do Astro (schemas Zod + loaders), não do Svelte                                                           | — (esclarecimento de papel, ver ADR-03)        |
| P4  | Autoria via Git (Markdown/MDX + notebooks `.py` no repositório)                       | Mesmo modelo do repositório [huggingface/blog](https://github.com/huggingface/blog)                                                                 | Avaliar CMS headless + live collections        |
| P5  | Idioma único pt-BR na v1, estrutura pronta para i18n                                  | Reduz escopo; Astro tem roteamento i18n nativo                                                                                                      | Ativar i18n na próxima fase (T-30)             |
| P6  | Gerenciadores: pnpm (JS) e uv (Python)                                                | O uv roda o `data/build.py` dos posts, o `marimo check` e o export da sessão dos cadernos (§7, §8)                                                  | —                                              |


### Decisões de 06/10/2026

- [x] **Q1 — Notebooks:** os dois modos, `inline` e `iframe`, foram a decisão de 06/10. Substituída em 14/10/2026: o modo inline foi adiado e o blog fica só com iframe (ver decisões de 14/10).
- [x] **Q2 — Autores:** autor único; sem collection `authors` nem páginas de autor (seção 6).
- [x] **Q3 — Comunidade:** fora do sprint 01; Giscus entra na Fase 4 do roadmap.
- [x] **Q4 — Ambientes:** sem staging; só preview por PR e produção.
- [x] **Q4b — Domínio:** decidida em 17/11/2026 (T-27). O blog fica na raiz `pedroknoll.com`, registrado na HostGator, com a zona na Cloudflare, na mesma conta do Worker. O Worker `blog` responde nela por Custom Domain, declarado no `wrangler.jsonc` (`routes` com `custom_domain: true`), e o token do CI ganha Workers Routes Write só nessa zona. O `www.pedroknoll.com` redireciona para a raiz por regra da zona. O `workers.dev` continua no ar (`workers_dev: true`), com `X-Robots-Tag: noindex`. O HSTS preload fica para depois.
- [x] **Q5 — Hospedagem:** Workers com Static Assets (P2 confirmada).
- [x] **Q6 — Volume:** blog pessoal, bem abaixo de 1.000 posts; build e paginação atuais bastam.
- [x] **Q7 — Notebooks pesados:** sim; implicações e estratégias na seção 7.

### Decisões de 09/10/2026

- [x] **Q8 — Versão do Astro:** Astro 7 com o processador `unified()` (ADR-01 revisado). O Astro 6 está em `specs/adr/ADR-01-v1-astro-6.md`.
- [x] **Q9 — Notebook inline:** em 09/10, declarado como `{ mode: inline }`, sem `src`. Substituída em 14/10/2026: o modo inline foi adiado (ver decisões de 14/10).
- [x] **Q10 — Rota de paginação:** ficava `/page/2`, a única rota fora do pt-BR. A T-123 remove a paginação e a rota; `/page/n/` responde 404, sem `_redirects`.

### Decisões de 14/10/2026

- [x] **Q11 — Notebook inline adiado:** o modo inline fica adiado por custo de manutenção (T-03, `specs/spikes/T-03-mdx-marimo.md`). O blog segue só com notebooks marimo em iframe (`marimo export html-wasm`). Reavaliar quando o mdx-marimo chegar a 0.1, ou quando houver uma opção pública para controlar Python e projeto no build (T-32). Substituída em 09/11/2026 pela Q14.

### Decisões de 22/10/2026

- [x] **Q12 — Identidade:** a identidade visual e verbal está em `specs/BRAND.md`. Em conflito de comportamento, a SPEC ganha. Tags no lugar de temas; o tempo do post é só o `minutesRead` (o `benchMinutes` saiu na T-62); imagem OG só quando não há capa; newsletter fora da v1; sem `dark:` nos componentes; chaves de frontmatter em inglês; `kind` no enum inglês (`concept`, `tutorial`, `lab`, `playbook`). A parte sobre tipos, temas e newsletter foi substituída pela Q20.

### Decisões de 09/11/2026

- [x] **Q13 — Escada e primitivas em dois modos:** no artigo, o degrau mais baixo que explica o conceito: 0 texto e fórmula, 1 figura estática (SVG no build, 0 JS), 2 figura em passos (Anterior/Próximo, no lugar de GIF), 3 explorável (island Svelte com `client:visible` e dados pré-calculados). Fora do artigo: 4 notebook marimo e 5 GPU (`gpuUrl`). O mesmo componente de `src/components/viz/` sem `client:*` é a figura estática e com `client:visible` é o explorável.
- [x] **Q14 — Notebook em página própria:** `marimo export html-wasm` é a página inteira em `/notebooks/<slug>/<nome>/`. A barra do lab do post leva a ela ("Abrir no marimo"); "Abrir no Colab" só com `gpuUrl`. Sem iframe, sem pôster e sem "Ativar interatividade" no post. Substitui a Q11.
- [x] **Q15 — RF-08 só para leves no lançamento:** o RF-08 continua Must, só para `compute: browser`. Notebooks pesados (T-17, T-33) ficam para depois do lançamento; até lá, treino pesado só pelo `gpuUrl`.

### Decisões de 10/11/2026

- [x] **Q16 — Lançamento pronto para conteúdo:** o foco passa de construir o blog para produzir conteúdo. O Gate 3 exige que um post seja escrito, revisado e publicado sem mudar arquivo fora da pasta dele (RNF-14). Testes de funcionalidade rodam na fixture (T-39); checagens de qualidade (Lighthouse, axe, links, JS por página) rodam em todo post publicado (T-77); cada post com dados tem o próprio script (T-79); a skill `novo-post` do Cursor é o guia do autor (T-80). O RF-08 segue Must para `compute: browser` (Q15), e a CSP do site sai antes da dos notebooks (T-16 e T-82).
- [x] **Q17 — Should e Could depois do lançamento:** RF-13 a RF-18 não bloqueiam o Gate 3; T-22 a T-26 vão para a Fase 4. O RF-22, Should, já foi entregue (T-47).

### Decisões de 16/11/2026

- [x] **Q18 — Caderno como complemento, aberto no molab:** qualquer post pode ter um ou mais cadernos marimo, e nenhum é obrigatório; o tipo `lab` sai (os tipos são `concept`, `tutorial` e `playbook`). O autor chama o componente `Notebook` no MDX onde quiser (`<Notebook src="./notebooks/<nome>.py" />`); um post com caderno é `.mdx`. O caderno abre no molab, o serviço gratuito da marimo, a partir do arquivo no GitHub: no navegador (`/wasm`) por padrão e no servidor, com GPU, com o atributo `gpu`. O blog não exporta nem hospeda caderno. Substitui a Q14 e a Q15. A T-97 confere o molab; se ele falhar, o export próprio volta em tarefa nova, mudando só o link do componente.
- [x] **Q19 — O molab depois da T-97** (`specs/spikes/T-97-molab.md`; atualiza o que a Q18 diz do servidor): o caderno abre no navegador (`/wasm`) por padrão, sem login; na T-97, ficou interativo em 6,9 s de mediana. Com `gpu`, o link leva à prévia estática do molab; de lá, o leitor com conta no molab clica em "Run it now" e "Run on server" e escolhe a GPU no painel Compute. Na T-97, a página de login mostrou "Join waitlist"; logado, o caderno leve subiu no servidor em 1 de 3 rodadas, e o pesado rodou com a GPU na única rodada feita. Os dados do caderno ficam na pasta dele e se leem com `mo.notebook_dir()` ou caminho relativo; `mo.notebook_location()` não lê no `/wasm`. O molab não aplica o `css_file` do caderno: sem `pk.css`. O molab não abre caderno de branch com `/` no nome, nem com `%2F`, e o link quebra quando o branch é apagado; o link do preview nesse caso é decisão da T-18.

### Decisões de 18/11/2026

- [x] **Q20 — Fase 4 depois do lançamento** (T-106; substitui a parte da Q12 sobre tipos, temas e newsletter; a Q21 decide a forma e ajusta os itens 3, 5 e 6). Substituída em 19/11/2026 pela Q22 onde discordar:
  1. **Tipo:** o `kind` passa a `article` e `prototype` (Artigo e Protótipo), um por post. É classificação: os dois podem ter caderno no molab, sem layout próprio, e cada tipo tem lista própria, com as rotas decididas na T-109. Saem `concept`, `tutorial` e `playbook` (T-110).
  2. **Tema:** campo `theme`, obrigatório, um por post, sem lista prévia. O frontmatter guarda o nome visível, e o build gera o slug a partir dele; duas grafias com o mesmo slug quebram o build. Não há arquivo central de rótulos: um tema novo não muda arquivo fora da pasta do post (RNF-14) (T-110).
  3. **Destaque:** o campo `featured` continua no schema, e os posts deixam de usá-lo.
  4. **Card:** o tema aparece no lugar do tipo. O card mostra fólio, data, título, tema, nível e tempo de leitura, sem o resumo. A forma sai da T-109 (T-111).
  5. **Filtro:** selects de tema e de tag nas listas completas, sem paginação, por script do próprio site, com a escolha gravada na URL. Sem JavaScript, a lista inteira e os links das páginas de tag (T-112).
  6. **Busca:** Pagefind, que pede `wasm-unsafe-eval` onde a busca roda. O lugar da busca (página própria, as listas ou o header) e a CSP que ele pede se decidem na T-109 e na T-22.
  7. **Comece aqui:** página com estrutura a definir na T-114. Substitui a página Sobre e o "Editar no GitHub" (T-114).
  8. **Compartilhar:** no fim do post: X, LinkedIn e e-mail por links, e "copiar link" (T-115).
  9. **Relacionados:** pelo tema, com as tags para desempatar (T-26).
  10. **Newsletter:** entra no escopo, com Beehiiv ou Kit, escolhido na T-116.
  11. **Header e footer:** revistos na T-109 e implementados na T-113.
  12. **Fontes e marca:** a Caveat sai (T-108); os símbolos da marca que o site não usa ficam em `src/assets/brand/`; o nível continua no card e no post; o `author.avatar` fica; o uso dele é a T-125.
  13. **Saem:** o embed de iframes (RF-20, T-29) e a reavaliação do modo inline do mdx-marimo (T-32). O i18n (T-30) fica para a próxima fase. O HSTS preload não entra; reavaliar se o domínio ganhar subdomínios ou e-mail.
- [x] **Q21 — Revisão visual da Fase 4** (T-109; a forma está na BRAND §7, §8, §9.1 a §9.3, §9.9, §9.12 a §9.14, §10 e §11). Substituída em 19/11/2026 pela Q22 e em 25/11/2026 pela Q23 onde discordar:
  1. **Listas:** `/artigos/` e `/prototipos/`, cada uma inteira, por data, sem paginação; um tipo sem post publicado não tem página. Cada tema tem a sua página, `/temas/<slug>/`, sem página `/temas/`, com seções por tipo quando tem os dois. A barra "Filtrar por tipo" e as páginas `/tipos/` saem (T-111).
  2. **Home:** a saudação e todos os posts, dos dois tipos, paginados (RF-03 sem mudança). Sem destaque: o `featured` fica no schema, sem efeito (ajusta o item 3 da Q20). A saudação fica só na home.
  3. **Card:** sem resumo e sem tipo; o tema, sem link, é cortado com reticências quando não cabe (T-111).
  4. **Tipos:** sem cor, com ícone: a folha para Artigo e o frasco para Protótipo, só parados. O topo do texto do post diz `/ ARTIGO` ou `/ PROTÓTIPO` (T-110). A lateral do post ganha a linha Tema, com link para a página do tema (T-111).
  5. **Filtro:** só por tema, num `select`, nas duas listas; sem filtro por tag (substitui essa parte do item 5 da Q20). Sem JavaScript, a lista inteira e os links das páginas de tema (T-112).
  6. **Busca:** nas duas listas, junto do filtro; procura só no tipo da lista e respeita o tema. O `wasm-unsafe-eval` vai só para `/artigos/` e `/prototipos/` (T-22; decide o lugar do item 6 da Q20).
  7. **Header e footer:** no header, `Comece aqui`, `Artigos` e `Protótipos`, e o controle de tema com o sol e a lua (T-113, T-114, T-24); no footer, o nome, o ano, RSS, GitHub e LinkedIn (T-113).
  8. **Comece aqui:** em `/comece-aqui/` (T-114).
  9. **Fim do post:** texto, compartilhar, apêndice, relacionados e newsletter, nessa ordem (T-115, T-26, T-116). A newsletter fica no fim do post; outro lugar, se houver, sai da T-116. Sai da BRAND o convite para abrir uma issue no fim do post.
  10. **Imagem OG:** a ficha da BRAND §11, com fólio, tipo, título, tema, nível, assinatura e domínio (T-23).

### Decisões de 19/11/2026

- [x] **Q22 — Refatoração da Fase 4** (T-118; substitui a Q20 e a Q21 onde discordar). Substituída em 25/11/2026 pela Q23 onde discordar:
  1. **Modelo:** saem `folio`, `level`, `featured` e o campo `theme`, que não entra. O `kind` passa a `article` e `prototype` (Artigo e Protótipo). Os dois posts publicados, hoje `concept`, viram `article`. O rascunho `2026-10-rascunho-de-teste` vira `prototype`. A `fixture-md` vira `prototype` e as outras três fixtures ficam `article`. A prova de tipo só com rascunho é um teste do Vitest; o cenário "Rascunhos" da §11 continua no E2E só para o post. Entram a folha e o frasco, em tinta. Na T-120, o topo da lateral diz `/ ARTIGO` ou `/ PROTÓTIPO`, e a coluna do texto fica só com o filete, alinhado ao da lateral. A palavra "fólio" sai; o post é "post" (T-120).
  2. **Card e destaque:** o card de produção perde o fólio e o nível, e a home perde o destaque. O RF-01 muda nesse ponto na T-120. O resto do RF-01, as três listas, muda na T-123.
  3. **Home e listas:** a saudação fica à esquerda a partir de `lg`. A home tem 5 recentes, o top 10 e 5 protótipos, cada lista com "Todos". A lista Protótipos não aparece quando não há protótipo publicado. As listas inteiras são `/blog/`, `/artigos/`, `/prototipos/` e `/mais-votados/`. O item é título, data, votos e tempo de leitura, também em `/tags/<tag>/`. Saem a paginação (o RF-03 e a exceção da Q10), `/page/n/` e `/tipos/`, que passam a 404, sem `_redirects`. Um tipo sem post publicado não tem página. `/tipos/` sai do sitemap (T-123).
  4. **Filtro:** um `select` nativo, uma tag por vez, gravada em `?tag=`, nas quatro listas. Sem JavaScript, a lista inteira e os links de `/tags/`. Em `/mais-votados/`, sem JavaScript, o aviso. O `Todos` da home mostra o total da lista: posts publicados, protótipos publicados, e, no ranking, posts com pelo menos 1 voto (T-124).
  5. **Busca:** o modal do Pagefind (Component UI, desde a 1.5; no ar, 1.6.0) abre pelo botão no header ou com Cmd/Ctrl+K, em todas as páginas. O índice cobre só o corpo dos posts. O `wasm-unsafe-eval` vale no site todo (T-22).
  6. **Header, footer e Comece aqui:** no header, a assinatura, Comece aqui, Artigos, Protótipos (este só com protótipo publicado), o lugar da busca e o lugar do tema. No footer, o nome, o ano, RSS, GitHub e LinkedIn (T-113). A página `/comece-aqui/` tem a estrutura definida na própria tarefa, com o link em primeiro no header (T-114).
  7. **Fim do post:** o voto (T-122), o compartilhar (T-115), o apêndice, os relacionados pelas tags (T-26) e a newsletter (T-116). A revisão visual desse fim é a T-117, que também troca as referências por citações com tipo (revisão 2 de 26/11/2026).
  8. **Newsletter:** Kit. O formulário é HTML do próprio site e aponta para `https://app.kit.com/forms/<id>/subscriptions`, sem o script do Kit, no fim do post e na home. O `form-action` e o DNS saem da T-116.
  9. **Imagem OG:** a ficha da BRAND §11, sem fólio, tema e nível. A forma está na BRAND §11 (T-119). Com capa, a capa ganha (T-23).
  10. **Upvotes anônimos:** substituem o RF-21. Uma linha por par (hash do IP, slug), sem cookie e sem desfazer; dois leitores no mesmo NAT dividem o voto. A gravação só acontece em `pedroknoll.com`. O slug é conferido contra o catálogo dos posts publicados. O top 10 só lista posts com pelo menos 1 voto, com desempate pela data mais recente. Sem JavaScript, um aviso. O teto diário por hash é 20 votos novos, no dia UTC (T-121). A API e o D1 são a T-121; o botão é a T-122. O site segue `output: 'static'`, sem `@astrojs/cloudflare`. O Worker tem um `main` só para `/api/*` (`run_worker_first`), com o binding do D1, e as páginas continuam vindo do `dist/`. O `_headers` não vale para a resposta do Worker, então os headers da API ficam no código. O ADR-04 e o ADR-05 mudaram na T-121.
  11. **Seguem no fim:** a forma está na BRAND 1.29 (§0, §1, §4, §6, §7, §8, §9.1 a §9.3, §9.12 a §9.14, §10 e §11; T-119). Cores das figuras (T-76) e tema escuro com sol e lua (T-24). Giscus (T-28) e o spike do Workers Previews (T-31).
  12. **Decisão 1A:** requisito já entregue muda no PR que muda o código. O handoff desta tarefa lista qual. Posts novos só depois da T-120.

### Decisões de 25/11/2026

- [x] **Q23 — Home e página do post** (T-126; mockups fora do repositório; substitui a Q20, a Q21 e a Q22 onde discordar). Só é decisão o que está aqui e na BRAND 1.36; tamanhos, pesos, hexes e textos do mockup que não aparecem nelas não são. O header e o footer não mudam:
  1. **Saudação:** a foto do autor (`site.author.avatar`, `public/avatar.jpg`), redonda, acima do h1: 88 px de `lg` em diante e 72 px abaixo, com alt `Foto de Pedro Knoll`. É o uso do avatar da Q20 item 12. O h1 é `Olá, eu sou o Pedro.`, com só "Pedro" em negrito, e a mão (`aceno.svg`) no fim, decorativa. Substitui `Bem-vindo ao pk.log`. Abaixo, `Aqui documento meus aprendizados e experimentos sobre Inteligência Artificial.` O RSS sai da fileira de links e vira um link com contorno, `Assinar via RSS`; o GitHub e o LinkedIn ficam na fileira (T-125).
  2. **Faixas da home:** o rótulo e o link à direita ficam na mesma linha de base. O link é `Todos os N posts →`, `Todos os N protótipos →` e `Ver ranking →`, este sem número, sempre em `accent` (T-125).
  3. **Item:** em Recentes e nas listas inteiras (`/blog/`, `/artigos/`, `/prototipos/`, `/tags/<tag>/`) e na Comece aqui, data, título e o tempo de leitura (relógio + `11 minutos`), sem votos e sem resumo. `NOVO` nos posts publicados nos últimos 7 dias, calculado no navegador a partir do `datetime`, com o lugar reservado no HTML; sem JavaScript, sem rótulo. Os votos ficam só em Mais votados, na home e em `/mais-votados/`: posição (01, 02…), título e `▲ N votos`, sem tempo de leitura. Protótipos, na home: miniatura de 72×54 recortada do `cover` (sem capa, um bloco neutro decorativo), título e a `description` em até 2 linhas, sem campo novo no schema (T-125 na home; T-131 nas listas e na Comece aqui).
  4. **Cor:** `accent` só no que é interativo: links, título no hover (com sublinhado) e foco. Nenhuma outra cor de destaque na interface além da mão. O hover do item é fundo `sheet` na linha e título em `accent` sublinhado; sai a queda dos outros itens para 0,35 de opacidade.
  5. **Cabeçalho do post:** o título e a linha fina ficam na coluna do texto. Logo abaixo, numa linha, a foto do autor (28 px) com o nome, a data, o tempo de leitura e o tipo (`Artigo` ou `Protótipo`); abaixo, as tags em etiquetas com contorno, cada uma com link para `/tags/<tag>/`; um filete fecha o cabeçalho. Saem da lateral a tabela de chave e valor e o rótulo `/ ARTIGO` ou `/ PROTÓTIPO`. Sai o título que aparecia acima da lateral ao rolar (T-128).
  6. **Índice:** volta como o RF-26, e não como reabertura do RF-05 (T-129).
  7. **Voto e compartilhar:** de `lg` em diante, num bloco mínimo na lateral, sticky na borda de baixo da tela; abaixo de `lg`, no fim do texto (RF-23, T-130). Substitui o lugar do compartilhar e do voto da Q20 item 8, da Q21 item 9 e da Q22 item 7. Não muda o resto do fim do post: apêndice, relacionados e newsletter.
  8. **Vocabulário do voto:** `Votar`, `Votado` e `votos` substituem `Curtir`, `Curtido` e `curtidas` em todo lugar (T-127).
  9. **Restrições:** o alinhamento do índice com o primeiro h2 (na T-129, a pedido do autor, o índice passou a começar na altura do texto, logo abaixo do filete do cabeçalho) e o "subir junto" no rodapé saem do layout em CSS (grid e sticky), sem JavaScript que meça e desloque a página (CLS, RNF-01). O que aparece ao rolar usa só opacidade e transform; com `prefers-reduced-motion`, sem animação e sem rolagem suave. Os scripts novos (progresso, seção ativa, aparecimento do bloco, `NOVO`) contam no `check:js` (RNF-02). A foto leva largura e altura no HTML; a T-125 mede o LCP da home. Nenhuma face de fonte nova: o h1 da saudação usa a IBM Plex Sans 400 e a Plex Sans Condensed 600, que a home já carrega, e o teto de 3 arquivos e 61.000 bytes e o `font-budget.spec.ts` não mudam.
  10. **Decisão 1A:** o RF-25 muda na T-127, o RF-01 na T-125, o RF-04 na T-128, e o RF-02, o RF-14 e a §6 na T-131. O RF-23 e o RF-26, ainda não entregues, mudam agora.
- [x] **Q24 — Item das listas inteiras** (T-131; pedido do autor, com mockups fora do repositório; substitui a Q23 item 3 nas listas inteiras e em `/mais-votados/`). Em `/blog/`, `/artigos/`, `/prototipos/`, `/tags/<tag>/` e `/mais-votados/`, de `lg` em diante, o h1, a contagem e o filtro ficam numa lateral à esquerda, na grade da home; em `/tags/<tag>/`, só o h1 e a contagem. A lista fica sob um rótulo único, `/ LISTAGEM`, no estilo das faixas da home, com o lado direito da linha reservado para a ordenação (T-133); em `/mais-votados/`, a ordem é o ranking. O item traz a data no formato da faixa `/ RECENTES` (`21.out.2026`, com o `NOVO`), o título, a `description` em até 2 linhas, o tempo de leitura e `▲ N votos`: de `sm` em diante em colunas (data, título e descrição, e tempo e votos à direita), abaixo de `sm` empilhado, com o tempo e os votos numa linha. Os votos só aparecem com 1 ou mais. Em `/prototipos/`, a miniatura do `cover` (sem capa, o bloco `sheet` da home). Em `/mais-votados/`, sem a posição. O hover é o da home, sem esmaecer os outros itens. As faixas da home não mudam. O item de post da Comece aqui é o de `/ RECENTES`, como na Q23. O catálogo dos posts publicados no HTML ganha a `description`, para o ranking montar o item.

## 3. Requisitos funcionais

A v1 entrega 11 requisitos Must; o restante entra por ordem de prioridade sem bloquear o lançamento. Os itens espelham o que o HF Blog oferece hoje, menos a camada social.


| ID    | Requisito                                                                             | Prioridade | Critério de aceite                                                                                                      |
| ----- | ------------------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| RF-01 | Home com saudação e três listas | Must       | Saudação só na home (BRAND §9.1): a foto do autor (`site.author.avatar`), redonda, 88 px de `lg` em diante e 72 px abaixo, com alt `Foto de Pedro Knoll` e largura e altura no HTML; o h1 `Olá, eu sou o Pedro.` em duas linhas fixas, em IBM Plex Sans 400, com só "Pedro" na fonte de display 600 e a mão (`aceno.svg`, `aria-hidden`) no fim; o texto de apresentação; `Assinar via RSS`, um link para `/rss.xml` com contorno e o ícone de RSS; e, abaixo dele, `GitHub ↗` e `LinkedIn ↗` na fileira de links, com a seta decorativa. De `lg` em diante, a saudação é uma lateral sticky à esquerda. Três faixas: 5 recentes, o top 10 e 5 protótipos; a de protótipos não aparece sem protótipo publicado. O link de cada faixa fica na linha de base do rótulo, em `accent`: `Todos os N posts →` (para `/blog/`) e `Todos os N protótipos →` (para `/prototipos/`), com o número no HTML, e `Ver ranking →` (para `/mais-votados/`), sem número, com ou sem JavaScript. O nome acessível é o texto sem a seta; com 1 item, `O único post` e `O único protótipo`. O item de Recentes traz data, título e o tempo de leitura (relógio e `11 minutos`, `1 minuto` no singular; "de leitura" só para leitor de tela e no `title`), sem votos; `NOVO` nos posts publicados hoje ou nos 6 dias anteriores, pela data UTC, calculado no navegador num lugar reservado no HTML, sem deslocar a lista; sem JavaScript, sem rótulo. O item de Mais votados traz a posição (`01`, `02`…), o título e `▲ N votos` (`1 voto`), em tinta; a contagem no HTML é `–` e o script troca pelo número; o ranking sai de um catálogo no HTML e de um GET `/api/votes`, e sem a API fica o aviso. O item de Protótipos traz a miniatura de 72×54 recortada do `cover` (sem capa, um bloco `sheet`), decorativa, o título e a `description` em até 2 linhas. O título dos itens é display 600, 20 px abaixo de `sm` e 26 px de `sm` em diante; em Mais votados e Protótipos, 22 px entre `sm` e `lg` e 20 px de `lg` em diante, com a `description` em 14 px, porque as duas faixas dividem a largura. No hover e no foco, a linha ganha fundo `sheet` e o título vai para `accent`, sem sublinhado e sem esmaecer os outros itens |
| RF-02 | Listas por tipo e páginas `/tags/[tag]` | Must       | `/blog/` lista os dois tipos. `/artigos/` e `/prototipos/` existem quando o tipo tem post publicado; senão, 404. Não há `/tipos/` nem barra de tipos. `/tags/[tag]/` existe para cada tag de post publicado; tag inexistente é 404. As listas são inteiras, sem paginação. As quatro listas têm um `select` nativo, uma tag por vez, gravada em `?tag=`. As listas, menos `/mais-votados/`, têm outro `select` nativo, `Ordenar por`, à direita do rótulo `/ LISTAGEM`: `Mais recentes` (o padrão, a ordem do HTML, sem parâmetro), `Mais antigos` (data crescente) e `Mais votados` (votos do GET `/api/votes`, com 0 incluído, empate pela data mais recente; desabilitado até os votos chegarem e com a API falhando), gravada em `?ordem=antigos|votados`; o filtro e a ordem mantêm o parâmetro um do outro, e um valor inválido sai da URL. Sem JavaScript, o select da ordem fica desabilitado e a lista vem por data (T-133). Sem JavaScript, a lista inteira e os links de `/tags/`; em `/mais-votados/`, sem JavaScript, só o aviso. De `lg` em diante, o h1, a contagem e o filtro ficam numa lateral à esquerda da lista. A lista fica sob o rótulo `/ LISTAGEM` (h2), e o título do post é h3. O item traz a data (`21.out.2026`), com `NOVO` nos posts publicados hoje ou nos 6 dias anteriores (calculado no navegador num lugar reservado); o título, display 600, 20 px abaixo de `sm` e 26 px de `sm` em diante; a `description` em até 2 linhas; o tempo de leitura (relógio e `11 minutos`, `1 minuto` no singular; "de leitura" só para leitor de tela e no `title`); e `▲ N votos` (`1 voto`), que só aparece com 1 voto ou mais, sem deslocar a lista. De `sm` em diante, o tempo e os votos ficam numa coluna à direita; abaixo, numa linha depois da descrição. Em `/prototipos/`, a miniatura do `cover`, decorativa (sem capa, um bloco `sheet`). Em `/mais-votados/`, o mesmo item, sem a posição. No hover e no foco, a linha ganha fundo `sheet` e o título vai para `accent`, sem sublinhado e sem esmaecer os outros itens (Q24). A forma está na BRAND §9.2 e §9.12 |
| RF-03 | ~~Paginação da listagem~~                                                             | Removido   | Saiu na T-123: as listas são inteiras. `/page/n/` responde 404, sem `_redirects`. A exceção da Q10 sai junto |
| RF-04 | Página do post com título, autor, tipo, data `21.out.2026` e tempo de leitura | Must       | O cabeçalho fica na coluna do texto, na largura da prosa: o título (h1, em 56 px de `lg` em diante), a linha fina e, numa linha, a foto do autor (28 px, redonda, decorativa, com largura e altura no HTML), o nome, a data, o relógio e `N minutos` (`1 minuto` no singular; "de leitura" só para leitor de tela e no `title`) e o tipo, `Artigo` ou `Protótipo`; abaixo, as tags em etiquetas com contorno, cada uma com link para `/tags/<tag>/`; um filete de 1 px em tinta fecha o cabeçalho. Sem fólio, sem nível e sem "Atualizado em"; o `updatedDate` continua no schema, no JSON-LD (`dateModified`) e no `og:updated_time`. De `lg` em diante, a lateral fica vazia na altura do cabeçalho; não há tabela de chave e valor, rótulo `/ ARTIGO` ou `/ PROTÓTIPO`, linha Tipo só para leitor de tela nem título acima da lateral ao rolar. Abaixo de `lg` e sem JavaScript, o mesmo cabeçalho. A foto não desloca o cabeçalho quando carrega (RNF-01). Quando o post tem `citations` ou `appendices`, a área de apêndice fica logo abaixo do corpo, na coluna do texto, com os apêndices do autor (Apêndice A, B…) e a lista numerada de citações, agrupada por tipo (Modelos, Datasets, Papers, Textos, Cursos, Vídeos), com o número contínuo pelos grupos. No texto, o marcador `[@chave]`, opcional, vira `[n]`, com link para a citação e nome acessível `Citação n`, sem JavaScript. Chave citada sem citação, citação dentro de link, chave repetida e `type` ausente ou fora da lista quebram o build. Post sem os dois campos não muda |
| RF-05 | ~~TOC lateral fixa (h2–h3) com seção ativa destacada~~                                | Removido   | Saiu na T-63: o post não tem sumário; a lateral do cabeçalho é parte do RF-04. O índice da Q23 é o RF-26                |
| RF-06 | Syntax highlighting com botão copiar                                                  | Must       | Shiki em build time, temas `pk-claro` e `pk-escuro`. Uma cerca com a meta `title=<arquivo>` depois da linguagem (```` ```py title=fol-001_embeddings.py ````) mostra o nome do arquivo na barra do bloco; sem `title=`, a barra não mostra nome. O botão diz Copiar e vira Copiado por 1,5 s; o `aria-label` é `Copiar código` e vira `Código copiado` junto com o texto, para o nome acessível conter o rótulo visível (WCAG 2.5.3). A barra existe com ou sem `title=` e com ou sem JavaScript; o nome do arquivo sai do build |
| RF-07 | Matemática LaTeX inline e em bloco                                                    | Must       | `remark-math` + `rehype-katex` no processador `unified()`, render no build                                              |
| RF-08 | Caderno marimo do post, aberto no molab                                              | Must       | O componente `Notebook`, no MDX, leva ao molab com o caminho do arquivo no repositório e a ref do build (`main` em produção e o commit do PR no preview): `/wasm` (navegador) por padrão e, com `gpu`, a prévia estática, de onde o leitor com conta no molab roda no servidor com GPU (Q19). O build falha se o arquivo não existir. A página do post não carrega Pyodide nem o runtime do marimo; o blog não exporta caderno (Q18) |
| RF-09 | Figuras e visualizações Svelte + D3 no MDX                                            | Must       | Sem `client:*`, a figura sai como SVG no HTML, sem JavaScript; com `client:visible`, vira explorável; nos dois casos o SVG está no HTML desde o build (seção 8) |
| RF-10 | Feed RSS e sitemap                                                                    | Must       | `/rss.xml` válido no W3C Validator; `sitemap-index.xml` gerado                                                          |
| RF-11 | Rascunhos (`draft: true`) visíveis só em preview                                      | Must       | Build de produção exclui drafts de páginas, feed e sitemap                                                              |
| RF-12 | SEO por post: title, description, canonical, Open Graph, cartão do X, JSON-LD `BlogPosting` | Must       | O `<title>` do post é o título do post. Home `{site.title} · {autor}`, post `{título} · {site.title} · {autor}`, `/blog/` `Blog · {site.title} · {autor}`, `/artigos/` `Artigos · {site.title} · {autor}`, `/prototipos/` `Protótipos · {site.title} · {autor}`, `/mais-votados/` `Mais votados · {site.title} · {autor}`, `/comece-aqui/` `Comece aqui · {site.title} · {autor}`, tag `Tag: <tag> · {site.title} · {autor}`, 404 `Página não encontrada · {site.title} · {autor}`. A 404 não tem canonical nem `og:url` e leva `noindex`, porque a Cloudflare serve `/404` com status 200. Todo post tem `og:image` (com `og:image:alt`, largura e altura) e o mesmo URL no `image` do JSON-LD: a capa, quando existe, ou a ficha gerada da RF-16 (T-23). Toda página tem `twitter:card`: `summary_large_image` com `og:image`, `summary` sem ela; com imagem, `twitter:image:alt` igual ao `og:image:alt`. Título, descrição e imagem do cartão vêm do `og:`, sem `twitter:` repetido (T-135). Validado no Rich Results Test; URLs absolutas montadas a partir de `SITE_URL` |
| RF-13 | ~~Link "Editar no GitHub" por post~~                                                  | Removido   | Saiu na T-106 (Q20): o site não leva ao GitHub pelo post                                                                |
| RF-14 | Página "Comece aqui"                                                                  | Should     | Página de entrada em `/comece-aqui/`, com o link em primeiro no header (BRAND §9.13). O conteúdo é o MDX editável `src/content/comece-aqui.mdx`: parágrafos e seções livres, e listas de posts e de links externos pelo `ReadingList`. Um post não publicado sai da lista sem quebrar o build. O item de post é o de Recentes da home (data com `NOVO`, título e tempo de leitura, sem votos); o item externo usa a mesma grade, com a fonte no lugar da data e `↗` no lugar do tempo. Sem link para o GitHub. A forma está na BRAND §9.15 |
| RF-15 | Busca full-text estática | Should | O Pagefind (Component UI, desde a 1.5; no ar, 1.6.0) indexa só o corpo dos posts, sem backend. O modal abre pelo botão no header ou com Cmd/Ctrl+K, em todas as páginas. O script do Pagefind carrega ao abrir. O `script-src` do site todo inclui `'wasm-unsafe-eval'`. A forma do botão e do modal está na BRAND §9.12 |
| RF-16 | Imagem OG gerada por post quando não houver capa | Should | Com capa, a capa ganha, e `/blog/<slug>/og.png` não existe. Sem capa, o build grava `/blog/<slug>/og.png`, PNG 1200×630 na ficha da seção 11 do BRAND, sem fólio, tema e nível, com o título em até 3 linhas, quebradas entre palavras, e reticências no fim da 3ª se passar; o `og:image:alt` é o título. O gerador é o `sharp` (T-23): o Pango dele só lê TTF e só acha fonte pelo fontconfig, então as TTF da IBM Plex Sans Condensed 600 e da IBM Plex Mono 400 vêm da Fonts API, em entradas só da OG, e o fontconfig do gerador conhece só elas. Se a display não carregar, o build falha |
| RF-17 | Tema escuro com controle segmentado, respeitando `prefers-color-scheme`               | Should     | O controle Claro/Escuro grava a escolha em `localStorage` e aplica `data-theme` na raiz. Sem escolha gravada, segue `prefers-color-scheme`. Sem flash de tema errado no carregamento. A chave é `pk-theme`, e um script inline no `<head>` aplica o tema antes da primeira pintura. Sem JavaScript, o CSS segue o sistema e o controle não aparece (T-24) |
| RF-18 | Posts relacionados ao fim (pelas tags) | Could | Até 2 posts com tags em comum, nunca o próprio, ordenados pelo número de tags em comum e, no empate, pela data mais recente; sem post com tag em comum, a seção não aparece (T-26) |
| RF-19 | Comentários via Giscus                                                                | Could      | Em todo post, a seção `/ COMENTÁRIOS`, na coluna do texto, depois dos relacionados (BRAND §9.14). O iframe de `https://giscus.app/pt/widget` é criado pelo script do site (`src/lib/post-comments.ts`, sobre a lógica pura de `src/lib/giscus.ts`), sem o `client.js` do giscus, só quando a seção chega a 600 px da tela (`IntersectionObserver`); antes disso, nada vai para giscus.app. A discussão fica no repositório do blog, na categoria `Comentários` (Announcement), com o mapeamento `specific`: o termo é o slug, com `strict`, e o preview cai na mesma discussão. As reações do post ficam desligadas (`reactionsEnabled=0`, decisão do autor na T-28), e a caixa de texto vem antes dos comentários. A altura vem do `resizeHeight` do widget, aceito só da origem `https://giscus.app`. O tema é `noborder_light` ou `noborder_dark`, pelo `data-theme` da raiz, e troca por `setConfig` quando o leitor troca o tema (RF-17). O login é do leitor, por OAuth do GitHub no giscus: a sessão volta na URL como `?giscus=`, o script a grava no `localStorage` (`giscus-session`) e a tira da URL; o `signOut` e os erros de credencial apagam a sessão. Com o foco dentro do iframe, o contorno vem do `data-focused`, porque o Chrome não aplica `:focus` ao iframe. O `giscus.json` da raiz limita as origens que podem embutir as discussões. Sem JavaScript, um aviso com o link da categoria nas Discussions. O script conta no `check:js` (cerca de 1,6 KB gzip por post)                                                                                |
| RF-20 | ~~Embed de Hugging Face Spaces e iframes genéricos~~                                  | Removido   | Saiu na T-106 (Q20)                                                                                                     |
| RF-21 | ~~Artigos da comunidade com login e upvote~~ | Substituído | Substituído pelo RF-25 (T-118, Q22) |
| RF-22 | `Callout` com `variant` `note`, `caution` ou `result`                                 | Should     | Rótulos visíveis `// NOTA DE BANCADA`, `[!] CUIDADO` e `= RESULTADO`, tudo em tinta                                    |
| RF-23 | Voto e compartilhar no post | Should | De `lg` em diante, um bloco mínimo no fim da lateral, abaixo do índice (RF-26), sticky na borda de baixo da tela. Com JavaScript, ele começa escondido e aparece, com opacidade e um deslize de 8 px de baixo para cima em 0,25 s (só `opacity` e `transform`), quando o filete que fecha o cabeçalho do post sai da tela, ou quando o fim do texto entra nela (num post curto, o filete pode nunca sair); quando o leitor volta ao topo, some do mesmo jeito. As duas coisas vêm de um `IntersectionObserver`, sem ouvir o scroll. Escondido, ele não recebe foco nem clique. Com `prefers-reduced-motion`, aparece e some sem animação. Em cima, um fio em `line`, sem rótulo, e o fundo `surface`. Na primeira linha, o botão de voto (RF-25): `▲ Votar N`, que vira `Votado N`, sem desfazer. Abaixo, `Compartilhar` e, numa linha, `X.com`, `LinkedIn`, `E-mail` e `Copiar link`. X.com, LinkedIn e e-mail são links com o título e a URL do post (o e-mail por `mailto:`; o LinkedIn só recebe a URL e lê o título do Open Graph), sem script de terceiro; `Copiar link` é um botão criado pelo script do próprio site, que vira `Copiado` por 1,5 s, com o `aria-label` `Link copiado` (`Link copiado` na tela quebraria a linha dos links). Sem "copiar markdown". No fim do texto, o bloco para no fim da coluna e sobe com a página; o índice só fica preso até 40 px acima desse ponto, e os dois sobem juntos, sem se sobrepor, só pelo layout em CSS (grid, flex e sticky), sem JavaScript que meça. Em tela baixa, em que o índice e o bloco se encontram durante a leitura, o fundo do bloco cobre a ponta do índice, sem texto sobre texto. Abaixo de `lg`, o bloco fica no fim da coluna do texto, 2,5rem abaixo dela e antes da faixa do apêndice, sem sticky e sem animação. Sem JavaScript, o bloco aparece parado, com o aviso do voto e os três links; de `lg` em diante, logo abaixo do índice, os dois presos juntos no topo. O script conta no `check:js` (RNF-02). A forma está na BRAND §9.14 (T-130) |
| RF-24 | Inscrição na newsletter | Should | Formulário HTML do próprio site para https://app.kit.com/forms/<id>/subscriptions, sem o script do Kit, com um único campo, `email_address`, no fim do post e na home. Com JavaScript, um script do próprio site envia o form em segundo plano (`fetch`, `Accept: application/json`, `credentials: "omit"`) e, quando o Kit responde 200 JSON com `status: "success"`, troca o conteúdo do card pela mensagem do site, clonada de um `<template>` do próprio HTML (nada da resposta do Kit entra no DOM); em qualquer outro caso (rede, CORS, status ou corpo inesperado), e sem JavaScript, fica o envio normal, para a página de sucesso do Kit (T-138). Depois da confirmação do double opt-in, o Kit leva o leitor a `/inscricao-confirmada/`: estática, sem JavaScript, com `noindex`, fora do sitemap e do RSS; a forma está na BRAND §9.14. O `form-action` e o DNS saem da T-116 |
| RF-25 | Upvotes anônimos | Should | Uma linha por par (hash do IP, slug), sem cookie e sem desfazer. O hash do IPv6 é o do prefixo /64 e o do IPv4 é o do endereço inteiro. O `localStorage` só muda o botão para `Votado`; limpar o storage não soma de novo se o IP for o mesmo, e dois leitores no mesmo NAT dividem um voto por post. A gravação acontece em pedroknoll.com, com Origin https://pedroknoll.com e Content-Type application/json, e no Worker de preview (`blog-preview`), com a Origin `https://` do próprio host no `workers.dev`, num D1 só dele (T-140); no `blog.p-giacometo.workers.dev` a API só lê. O slug é conferido contra o catálogo dos posts publicados e o slug desconhecido não é gravado. O top 10 só lista posts com pelo menos 1 voto, com desempate pela data mais recente. Sem JavaScript, um aviso. O teto diário é de 20 votos novos por rede, no dia UTC: a rede é o IPv4 inteiro ou o prefixo /48 do IPv6, e um /48 dá no máximo 20 votos novos por dia, somados todos os seus /64. Cada voto novo escreve 3 linhas (a tabela, o índice da rede e o total do post), e 20 votos novos são 60 linhas (T-121, T-142). O POST sem `Content-Length`, ou com corpo acima de 1 KB, responde 400 sem ler o corpo (T-142). A API é a T-121. O botão (BRAND §9.14) mostra `Votar` e a contagem, em tinta (`▲ Votar 12`); depois do clique, `Votado 12`. Para o leitor de tela, a contagem diz `voto` com 1 e `votos` nos outros casos; sem API, a contagem fica em `–`. Um POST que falha volta a `Votar` sem gravar o `localStorage`. O CLS da contagem é o Playwright, com `page.route`, abaixo de 3 px |
| RF-26 | Índice do post na lateral | Should | De `lg` em diante, na lateral, um `nav` com nome acessível `Neste artigo`. No topo, o rótulo `/ NESTE ARTIGO` e, à direita, a porcentagem lida, com `aria-hidden`; o filete embaixo do rótulo é a barra de progresso, 2 px em `line`, preenchida em tinta. Um item por h2, numerado `01`, `02`…, com link para a âncora do h2 e divisórias entre os itens; a seção atual tem fundo `sheet`, título em 600 e `aria-current="location"`. No fim, o relógio e `N minutos de leitura`. O topo do índice fica na altura do começo do texto, logo abaixo do filete que fecha o cabeçalho, e o índice fica sticky ao rolar, a 3rem do topo da tela, o mesmo respiro que o bloco de voto e compartilhar (RF-23) deixa entre o último link e a borda de baixo; as duas coisas saem do layout em CSS (grid e sticky), sem JavaScript que meça ou desloque a página (CLS, RNF-01). A seção atual é a do último h2 que passou de 15% da altura da tela, e a última no fim do texto; o título em 600 não muda a altura do item. Sem rolagem suave com `prefers-reduced-motion`. Sem JavaScript, os links funcionam, sem progresso e sem seção ativa. Abaixo de `lg`, o índice não aparece. Post com menos de 2 h2 não tem índice. O script do progresso e da seção ativa conta no `check:js` (RNF-02). A forma está na BRAND §9.3 (T-129) |


## 4. Requisitos não-funcionais

Cada RNF tem um número verificável no CI; o que não dá para medir automaticamente vira item de checklist de revisão.


| ID     | Área             | Requisito                                                                                                                                                               | Como verificar                                                                                                                                                                                                                             |
| ------ | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| RNF-01 | Performance      | LCP < 2,0 s e CLS < 0,05 em 4G simulado (home e post sem notebook)                                                                                                      | Lighthouse CI no job `lighthouse`, contra o `dist/` do build servido localmente (`staticDistDir`), na home e em cada post publicado que o PR pode ter mudado, sem URL escrita à mão: o `lighthouserc.cjs` monta a lista na hora, com cada pasta de `dist/blog/` que tem `index.html`; com o diff só em pastas de post publicado, a lista é a home e esses posts (`LIGHTHOUSE_MODE=posts`, T-86). Perfil mobile padrão do Lighthouse, com throttling simulado "Slow 4G" (150 ms de RTT, 1,6 Mbps, CPU 4×), mediana de 5 execuções (T-78). As quatro categorias ≥ 95 também são asserção `error` desde a T-13. Uma segunda passada, no job `lighthouse-fixtures`, com as mesmas asserções e 5 execuções, mede cada fixture do build de teste, sem a home (`LIGHTHOUSE_SCOPE=fixtures`, T-39); no modo `posts`, ela não roda (T-86)                                                                                                                                                                                                             |
| RNF-02 | Performance      | JS inicial ≤ 50 KB gzip **por página** sem islands; cada island D3 ≤ 40 KB gzip. O blog não carrega o runtime do marimo (Q18). Os scripts do próprio site entram no JS inicial da página, a começar pelo voto (T-122), e só chamam `/api/*` da mesma origem (`connect-src 'self'`), com uma exceção: o envio da newsletter ao Kit (`https://app.kit.com`, RF-24, T-138)                                    | `pnpm check:js` (`scripts/check-page-js.mjs` sobre a função pura `src/lib/page-js.ts`) soma, por página de `dist/`, o JS que o HTML referencia: `<script src>`, script inline executável, `modulepreload` e os imports estáticos transitivos; `import()` dinâmico não conta. Limite de 50.000 bytes gzip. Página com JS externo ou referência inexistente falha a verificação. O beacon do Web Analytics, injetado pela Cloudflare na borda, não está no `dist/` e fica fora dessa conta (T-27). Cada `astro-island` conta à parte: o `component-url`, o `renderer-url` e o `before-hydration-url`, quando há, com os imports estáticos de cada um, até 40.000 bytes gzip por island; os scripts inline que o island acrescenta contam no JS inicial da página (T-19). Um glob único sobre `dist/_astro/*.js` não serve: somaria chunks de páginas diferentes. A página de post soma o script do voto |
| RNF-03 | Performance      | Nenhuma página do blog requisita Pyodide nem o runtime do marimo: o caderno abre no molab (Q18)                                                                         | Teste E2E da §11: post sem caderno e post com caderno não requisitam `/pyodide\|marimo/` (T-74)                                                                                                                                             |
| RNF-04 | Acessibilidade   | WCAG 2.2 AA; gráficos D3 com `role="img"`, `aria-label` e tabela de dados alternativa. Animações da marca respeitam `prefers-reduced-motion`. Lápis não é texto menor que 24 px sobre folha clara | axe-core no Playwright, zero violações serious/critical em cada página publicada do build de teste, que tem também as fixtures (a home, cada post, uma tag, `/comece-aqui/` e `/blog/`), no tema claro (`tests/e2e/quality.spec.ts`) e no escuro (T4 de `tests/e2e/theme.spec.ts`); E2E com `prefers-reduced-motion: reduce` nas animações da marca |
| RNF-05 | SEO              | HTML semântico, um `h1` por página, URLs estáveis `/blog/[slug]`                                                                                                        | Teste de build + Lighthouse SEO ≥ 95                                                                                                                                                                                                       |
| RNF-06 | Segurança        | Headers: CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`. Na CSP das páginas, o `script-src` admite `'self'`, `'wasm-unsafe-eval'`, os hashes do build e só a origem `https://static.cloudflareinsights.com` (Web Analytics, T-27), e o `frame-src` só admite `https://giscus.app`, o iframe dos comentários (RF-19, T-28). O `form-action` só admite `https://app.kit.com`, para onde a newsletter posta e onde o Kit redireciona depois do envio (RF-24, T-116), e o `connect-src` admite `'self'` e essa mesma origem, do envio da newsletter em segundo plano (RF-24, T-138). A resposta de `/api/*` não lê o `_headers`: o Worker repete o HSTS, o nosniff, a Referrer-Policy e a Permissions-Policy do `buildHeaders()`, e acrescenta `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `X-Robots-Tag: noindex` e `Cache-Control: no-store` (T-121)                                                                                   | `dist/_headers` gerado no build e conferido por teste de artefato; securityheaders.com em produção. Os quatro headers da API são comparados ao `buildHeaders()` no Vitest, e o Playwright da API lê a resposta do `wrangler dev`                                                                                                                                         |
| RNF-07 | Segurança        | O `script-src` de todas as rotas inclui `'wasm-unsafe-eval'`, porque a busca roda no cliente (T-22). O blog não hospeda caderno e não admite as origens do Pyodide (Q18). O `dist/_headers` gerado tem no máximo 100 regras (limite da Cloudflare) | Teste de artefato: o `script-src` de cada rota contém `'wasm-unsafe-eval'`; o build falha acima de 100 regras                                                                                                                                                 |
| RNF-08 | Build            | Build completo < 5 min com 200 posts                                                                                                                                   | Medido no CI                                                                                                                                                                                                                              |
| RNF-09 | Confiabilidade   | Build falha se frontmatter for inválido, link interno quebrar, notebook falhar no `marimo check` ou dado pré-calculado não bater com o `data.lock`                                   | Zod + `astro check` + verificador de links + `marimo check` + `pnpm check:data`                                                                                                                                                            |
| RNF-10 | Custo            | US$ 0/mês até o limite do plano free. Os assets estáticos não são cobrados. Com `run_worker_first` em `/api/*`, só essas rotas contam nos 100.000 pedidos por dia do Worker; acima do limite elas recebem 429 e as páginas continuam vindo dos assets. O D1 free tem 5 milhões de linhas lidas por dia, 100.000 linhas escritas por dia e 5 GB. Um índice soma uma linha escrita. O GET lê uma linha por post, a do total em `vote_totals`, e não a tabela dos votos (T-142). Sem `cache.enabled`: com ele ligado, o pedido de asset também conta (T-121)                                                                                                   | Revisão mensal no dashboard Cloudflare                                                                                                                                                                                                     |
| RNF-11 | Privacidade      | Analytics sem cookies; o beacon do Web Analytics automático é injetado pela Cloudflare na borda, fora do `dist/`, do `check:js` e do Lighthouse (T-27). O voto não grava IP cru nem cookie: o hash é o HMAC-SHA-256, em hex, com o secret `VOTE_IP_SALT` como chave, do IPv4 inteiro ou do prefixo /64 do IPv6 (os 4 primeiros grupos, em hex sem zeros à esquerda) (T-121, T-142). A linha guarda também o hash da rede, com o mesmo sal, do IPv4 inteiro ou do prefixo /48 do IPv6, só para o teto diário (T-142). O Worker de preview tem um `VOTE_IP_SALT` próprio, diferente do de produção, e grava num D1 só dele (T-140). O hash do voto é guardado sem prazo e o `VOTE_IP_SALT` não é trocado: apagar a linha ou trocar o sal deixaria o mesmo IP votar de novo no mesmo post (RF-25) (T-141)                                                                                                                                                   | Cloudflare Web Analytics. O Vitest confere que a linha gravada é o hash e que o IP não aparece nela                                                                                                                                                                                                                   |
| RNF-12 | Manutenibilidade | TypeScript strict, ESLint + Prettier, Ruff para Python                                                                                                                  | Gates no CI                                                                                                                                                                                                                                |
| RNF-13 | Performance      | INP p75 ≤ 200 ms em campo                                                                                                                                               | Cloudflare Web Analytics (RNF-11), que reporta LCP, INP e CLS, na configuração automática, ligada no painel depois do merge da T-27. O Lighthouse não mede INP                                                                                                                          |
| RNF-14 | Manutenibilidade | Publicar um post não exige mudar arquivo fora da pasta dele em `src/content/posts/`: nem `src/` fora dela, nem `tests/`, nem configuração | Testes de funcionalidade só na fixture (T-39); axe, links e JS por página em todo post publicado, com a lista gerada do `dist/` (T-77); Lighthouse em cada post quando ele muda e em todos quando muda qualquer arquivo fora das pastas de post (T-86); figura sem tag que feche o `svg` em cada página (`pnpm check:svg`, T-104); dados pelo script da pasta do post (T-79); no Gate 3, um post criado pela skill `novo-post` e montado pelas skills de bloco passa no CI sem outra mudança (T-80, PR #87) |


## 5. Arquitetura e decisões de stack

A arquitetura é um build estático: o Astro gera o HTML, a Cloudflare serve os arquivos e, só em `/api/*`, um Worker com D1. O caderno roda no molab, fora do blog. As páginas não rodam no servidor.

```mermaid
flowchart LR
  subgraph repo["Repositório"]
    mdx["posts: index.mdx"]
  end
  subgraph ci["GitHub Actions"]
    ab["astro build<br/>gera dist/_headers"]
    pf["pagefind"]
  end
  mdx --> ab --> pf --> dist["dist/"]
  dist -- "wrangler deploy" --> cf["Cloudflare Workers<br/>Static Assets"]
  cf -->|"/api/*"| api["worker/index.ts"]
  cf -->|"resto"| br["Navegador"]
  api --> br
  api --> d1[("D1 blog-votes")]
  molab["molab<br/>caderno do post"]
  br -. "botão do caderno" .-> molab
  molab -. "lê o .py no GitHub" .-> mdx

```



Em produção, as páginas são arquivos do `dist/`; só `/api/*` roda no Worker. O caderno roda no molab, fora do blog, e a página do post não baixa Pyodide.

### ADRs


| ADR    | Decisão                                                                                                                                                                                | Alternativas descartadas                                                                                          | Motivo                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ADR-01 | **Astro 7**, `output: 'static'`, content collections com loader `glob` e schemas Zod 4 (`astro/zod`). Markdown e MDX passam pelo processador `unified()` de `@astrojs/markdown-remark` | Next.js, Hugo, Docusaurus; Astro 6 (ver `specs/adr/ADR-01-v1-astro-6.md`); processador Sätteri, padrão do Astro 7 | Islands nativos, zero JS por padrão, MDX de primeira classe. O [Astro 7](https://docs.astro.build/en/guides/upgrade-to/v7/) saiu em 22/06/2026 e a doc do Astro 6 virou snapshot sem manutenção. O `unified()` mantém `remark-math`, `rehype-katex` e o tempo de leitura sem precisar portá-los para o Sätteri. Revisado em 09/10/2026 (Q8) |
| ADR-02 | **marimo no molab:** o componente `Notebook`, no MDX do post, leva ao caderno no molab, aberto a partir do arquivo no GitHub (`/wasm` no navegador; com `gpu`, a prévia estática, de onde o leitor com conta roda no servidor com GPU); o blog não exporta nem hospeda caderno | Jupyter + nbconvert estático; Thebe/Binder; mdx-marimo no meio do texto (adiado, ver `specs/adr/ADR-02-v1-mdx-marimo.md` e `specs/spikes/T-03-mdx-marimo.md`); iframe no post (ver `specs/adr/ADR-02-v2-iframe.md`); página própria com `marimo export html-wasm` em `/notebooks/` (substituída na T-96, ver `specs/adr/ADR-02-v3-pagina-propria.md`); islands (prévia, com fontes e KaTeX de CDN) | O caderno é complemento do post. O molab é gratuito, roda no navegador ou no servidor com GPU (este pede ao leitor uma conta no molab, Q19) e lê o arquivo direto do GitHub ([docs](https://docs.marimo.io/guides/molab/)). O blog deixa de gerar, hospedar e proteger páginas de caderno (exportação, runtime compartilhado, CSP com `wasm-unsafe-eval`, R2), e o post continua sem Pyodide (RNF-03). Custo: dependência de um serviço de terceiros, a versão do marimo do molab e o endereço dele; se ele falhar, o export próprio volta mudando só o link do componente. Revisado na T-96 (Q18) e na T-99 (Q19, medido na T-97) |
| ADR-03 | **Svelte 5** para islands interativos; **D3 v7** só para cálculo (escalas, eixos, layouts), com o Svelte dono do DOM                                                                   | React + D3; Observable Plot puro                                                                                  | Svelte compila para bundles pequenos; D3 manipulando DOM brigaria com a reatividade. Content collections ficam no Astro, não no Svelte. Não há segundo framework de UI. Componente Svelte sem `client:*` é renderizado no build e não envia JavaScript.                                                                                                                                                      |
| ADR-04 | **Cloudflare Workers com Static Assets** e um Worker só para `/api/*` (`main`, `assets.binding`, `run_worker_first: ["/api/*"]`, D1 `blog-votes`). Sem `cache.enabled`. O preview dos PRs é outro Worker, `blog-preview` (`env.preview`), com o D1 `blog-votes-preview` e sal próprios | Cloudflare Pages, Vercel, Netlify; Workers Caching (`cache.enabled`), que passa a cobrar os assets | [Recomendação atual](https://docs.astro.build/en/guides/deploy/cloudflare) para projetos novos; os assets continuam de graça e só `/api/*` conta nos 100.000 pedidos por dia. Confirmado em 06/10 (Q5). O D1 entrou na T-121. O Worker de preview entrou na T-140: o token do job `preview` só alcança ele, e nada do preview usa dado ou secret de produção |
| ADR-05 | Sem SSR. A API de votos é um Worker comum (`worker/index.ts`), com `output: 'static'` | `@astrojs/cloudflare` | O site continua estático. Os upvotes não pedem render por request; o adapter SSR ficaria de fora e a CSP, o `dist/` e o custo mudariam de lugar. Revisado na T-121 |
| ADR-06 | **Pagefind** para busca                                                                                                                                                                | Algolia, Orama                                                                                                    | Indexa o `dist/` no pós-build, roda 100% no cliente, sem custo                                                                                                                                                                                                                                                                                                                                           |
| ADR-07 | **Tailwind CSS v4** + plugin `typography` para a prosa                                                                                                                                 | CSS Modules, UnoCSS                                                                                               | O HF Blog usa Tailwind; tipografia de artigo pronta                                                                                                                                                                                                                                                                                                                                                      |


### Riscos técnicos

- **Modo inline adiado** na T-03, por custo de manutenção. A T-32, que o reavaliaria, saiu na T-106 (Q20) (`specs/spikes/T-03-mdx-marimo.md`). O iframe no post saiu em 09/11/2026 (Q14), e a página própria do caderno, na T-96: o caderno abre no molab (Q18).
- **Pacotes sem wheel WebAssembly** não rodam no navegador (`/wasm`). Mitigação: o caderno que precisa de outro vai com `gpu`, que pede ao leitor uma conta no molab (Q19).
- **Astro 7 é estrito com HTML.** O compilador Rust recusa tags não fechadas e não corrige aninhamento inválido; o padrão `compressHTML: 'jsx'` remove espaço entre elementos inline. Mitigação: `astro check` no CI e revisão visual do preview.
- **Dependência do molab:** serviço gratuito de terceiros, com a versão do marimo dele. Mitigação: o arquivo do caderno fica no repositório, e o export próprio volta em tarefa nova, mudando só o link do componente (T-97). Na T-97, logado, o servidor do molab subiu o caderno em 1 de 3 rodadas, numa tarde só; o caminho padrão é o `/wasm` (Q19).

## 6. Modelo de conteúdo

A v1 tem uma única collection, `posts`. O autor é único e vem de `src/site.config.ts`; tags são derivadas dos posts. Todo campo é validado por Zod no build, e um frontmatter inválido quebra o build (RNF-09). O schema inclui `kind`. O schema abaixo é o do `content.config.ts` desde a T-120.

### Convenção de pastas

Cada post é uma pasta: o slug é o nome da pasta, e capa, imagens, dados e notebooks moram junto do texto.

```text
src/
├── site.config.ts
└── content/posts/
    └── 2026-10-intro-a-embeddings/
        ├── index.mdx
        ├── cover.png
        ├── figs/
        ├── data/              # build.py do post, o JSON que ele grava e data.lock; raw/ com as entradas (T-73, T-79)
        └── notebooks/
            └── treino.py      # caderno, aberto no molab pelo componente Notebook

```

### Schemas (`src/content.config.ts`)

```ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod'; // Zod 4
import { KINDS } from './lib/kind';
import { postIdFromEntry } from './lib/post-id';
import { CITATION_TYPES, duplicateCitationKeys } from './lib/citations';

// Tudo o que o post cita, direta ou indiretamente; o [@chave] no texto é
// opcional. O schema fica em src/lib/citations.ts, ao lado de CITATION_TYPES e
// dos rótulos dos grupos.
const citation = z.strictObject({
  key: z.string().regex(/^[a-z0-9-]+$/), // mesma regra de tags
  type: z.enum(CITATION_TYPES), // model | dataset | paper | article | course | video
  authors: z.array(z.string().min(1)).min(1),
  title: z.string().min(1),
  year: z.int(),
  venue: z.string().min(1),
  url: z.url(),
});

// Apêndice do autor, em texto puro: um <p> por parágrafo.
const appendix = z.strictObject({
  title: z.string().min(1),
  paragraphs: z.array(z.string().min(1)).min(1),
});

const posts = defineCollection({
  loader: glob({
    pattern: '**/index.{md,mdx}',
    base: './src/content/posts',
    // id = nome da pasta, validado por postIdFromEntry; é o slug de /blog/[slug]
    generateId: ({ entry }) => postIdFromEntry(entry),
  }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().max(90),
        description: z.string().min(50).max(160),
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        kind: z.enum(KINDS), // article | prototype, em src/lib/kind.ts
        tags: z.array(z.string().regex(/^[a-z0-9-]+$/)).max(6).default([]),
        cover: image().optional(),
        coverAlt: z.string().optional(),
        draft: z.boolean().default(false),
        citations: z
          .array(citation)
          .refine((items) => duplicateCitationKeys(items).length === 0, {
            error: (iss) =>
              `Chave de citação repetida: ${Array.isArray(iss.input) ? duplicateCitationKeys(iss.input)[0] : ''}`,
          })
          .default([]),
        appendices: z.array(appendix).max(26).default([]),
        canonical: z.url().optional(),
      })
      .refine((d) => !d.cover || d.coverAlt, {
        error: 'coverAlt é obrigatório quando há cover',
        path: ['coverAlt'],
      }),
});

export const collections = { posts };

```

Notas de Zod 4: `z.url()` substitui `z.string().url()`, e o parâmetro `error` substitui `message`. As formas antigas ainda funcionam, mas estão depreciadas.

### Autor (`src/site.config.ts`)

```ts
import avatar from '~/assets/avatar.jpg';

export const site = {
  title: 'pk.log',
  // SITE_URL é a variável do repositório; em produção, https://pedroknoll.com.
  url: import.meta.env.SITE_URL ?? 'https://blog.exemplo.com',
  author: {
    name: 'Pedro Knoll',
    avatar, // ImageMetadata: cada uso pede ao getImage a variante no dobro do tamanho mostrado (T-134)
    bio: 'Aprendizados e experimentos em IA',
    github: 'https://github.com/Pedroknoll',
    linkedin: 'https://www.linkedin.com/in/pedro-henrique-knoll-giacometo/',
  },
} as const;

```

Os literais `pk.log`, `Pedro Knoll` e a descrição curta entraram na T-43. `github` e `linkedin` são as URLs completas dos perfis, usadas nos links da saudação; o `huggingface` saiu (T-69).

### Exemplo de frontmatter

```yaml
---
title: "Embeddings na prática: similaridade de cosseno"
description: "Como calcular e visualizar similaridade entre frases, com um notebook marimo que roda no seu navegador."
pubDate: 2026-10-20
kind: article
tags: [nlp, embeddings]
cover: ./cover.png
coverAlt: "Pontos coloridos agrupados num plano 2D"
---

```

### Regras derivadas

- `getPublishedPosts()` é o único acesso à collection nas páginas. Filtra `draft` quando `SHOW_DRAFTS` não é `true` e ordena por `pubDate` desc, com desempate por `id` crescente.
- Fixtures de teste (T-39) são pastas `src/content/posts/fixture-<nome>/`, e pasta de post real nunca começa com `fixture-`. O loader só as carrega com `SHOW_FIXTURES=true` (sem prefixo `PUBLIC_`, como `SHOW_DRAFTS`); sem ela, o `pattern` do glob nega `fixture-*/**` (`postsGlobPattern`, em `src/lib/published.ts`), e o build nem lê essas pastas: uma entrada carregada e só filtrada poria o JS das islands dela no `dist/`. Com a variável, a fixture é um post publicado como os outros (home, listas, tags, RSS e sitemap). `scripts/check-no-fixtures.mjs` reprova o `dist/` de produção que tenha `blog/fixture-*` ou o texto `/blog/fixture-`. São quatro: `fixture-md` (`.md`, `updatedDate`, h2 a h4, código, fórmula, citações e apêndice), `fixture-mdx` (as figuras, os exploráveis, os dados da T-73, os Callouts, as citações (uma sem marcador) e, no primeiro viewport do celular, fórmulas inline e uma em bloco, com o ∑, desde a T-88, e com `\sum` inline, `\mathbf` e `\mathbb`, desde a T-136; no fim, o caderno de prova `notebooks/prova.py`, chamado duas vezes pelo componente `Notebook`, sem e com `gpu`, desde a T-74, e a sessão dele em `notebooks/__marimo__/session/`, desde a T-103), `fixture-sem-titulos` (capa e data de 2099, só parágrafos) e `fixture-formulas` (`.md`, o pior caso de fórmula: 33 fórmulas inline e 10 em bloco, com os 5 arquivos da marca e os 6 do KaTeX que a guarda de fontes admite (T-89); sem fórmula no primeiro viewport do celular, porque a prova da T-88 é a `fixture-mdx`, e com ênfase, negrito e código inline no primeiro parágrafo, a prova da T-90).
- `kind` usa o enum inglês `article` e `prototype`, com `article` primeiro. Os rótulos pt-BR (`Artigo`, `Protótipo`) e os slugs (`artigos`, `prototipos`) ficam em `KIND_LABELS` e `KIND_SLUGS`, em `src/lib/kind.ts`, ao lado de `KINDS`, que o schema usa. Não vão no frontmatter. Os dois posts publicados são `article`. O rascunho `2026-10-rascunho-de-teste` é `prototype` e nunca será publicado. A `fixture-md` é `prototype` e as outras três fixtures são `article`. A prova de tipo só com rascunho é o Vitest: `kindCounts(selectPublished(...))` devolve só o tipo publicado quando `SHOW_DRAFTS` não é `true`.
- O tempo do post é só o `minutesRead`. Temas da marca são rótulo em `src/data/tags.ts`, não um segundo campo. O caderno não tem campo no frontmatter: o componente `Notebook` aponta o arquivo no MDX (§7).
- Citações e apêndices ficam no frontmatter (`citations` e `appendices`) e não contam no `minutesRead`. `citations` lista tudo o que o post cita, direta ou indiretamente; o `type` é um de `model`, `dataset`, `paper`, `article`, `course` e `video`, com os rótulos dos grupos em `CITATION_TYPE_LABELS` (`Modelos`, `Datasets`, `Papers`, `Textos`, `Cursos`, `Vídeos`; `article` é `Textos` para não colidir com o tipo de post `Artigo`), em `src/lib/citations.ts`. A citação no corpo, no `.md` e no `.mdx`, é `[@chave]`, opcional, uma chave por marcador; duas seguidas se escrevem `[@a] [@b]`.
  - **Ordem e número:** `orderCitations` agrupa as citações na ordem de `CITATION_TYPES` e, dentro do grupo, mantém a do frontmatter. O `n` é a posição nessa ordem, a partir de 1, contínua pelos grupos; não é a posição no frontmatter nem a ordem da primeira citação.
  - **Plugin:** `src/lib/remark-citations.mjs`, registrado nos dois `unified()` entre o `remark-math` e o do tempo de leitura, lê as citações em `file.data.astro.frontmatter.citations` (o frontmatter cru) e chama `applyCitations`, de `src/lib/citations.ts`. Cada marcador vira um link `[n]` para `#cit-<chave>`, com `aria-label` `Citação n`. O marcador não é procurado em código, fórmula, HTML cru nem expressão MDX.
  - **Quebram o build:** chave citada que não está em `citations` (`Chave citada sem citação: @<chave> em <arquivo>`), citação dentro de link (`Citação dentro de link: @<chave> em <arquivo>`), chave repetida (`Chave de citação repetida: <chave>`, pelo schema, que falha antes do plugin) e `type` ausente ou fora da lista (pelo schema). Uma citação sem marcador no texto não quebra (citação indireta).
  - **Área:** sai de `postAppendix` e fica fora do `article`, logo depois dele, na coluna do texto (BRAND §9.3), uma `section` com nome acessível `Apêndice` (landmark `region` dentro do `main`, não `aside`). Cada apêndice tem um h2 (`id` `apendice-a`, `apendice-b`…) com nome acessível `Apêndice A · <título>`: o rótulo `/ APÊNDICE A` e o título, seguidos de um `<p>` de texto puro por parágrafo. Depois, o h2 `Citações` (`id` `citacoes`) e um h3 `<Rótulo> · <contagem>` por grupo, só os grupos com itens, cada um com um `ol` nativo cujo `start` continua a numeração do grupo anterior. Cada item, com `id` `cit-<chave>`, traz o `[n]` (decorativo, `aria-hidden`), o título com link numa linha e, abaixo, `<autores>, <ano>. <veículo>.`; dois autores com " e ", três ou mais com vírgulas e " e " antes do último. Sem link de volta da citação para o texto e sem itálico na área.
- A data visível é `21.out.2026`. O dia tem dois dígitos (`05.out.2026`), o mês vem de uma lista fixa em minúsculas e sem ponto, e o ano tem quatro dígitos, sempre em UTC. A função é `formatPubDate`, em `src/lib/format-date.ts`, sem `Intl`. Vale para a publicação e para o "Atualizado em". O atributo `datetime` continua ISO.
- O slug é o `id` gerado pelo `generateId` do loader (nome da pasta). `postIdFromEntry` exige exatamente dois segmentos (`pasta/index.md` ou `pasta/index.mdx`) e pasta `^[a-z0-9-]+$`; caso contrário o build falha citando o entry. Nenhuma página recalcula slug por conta própria.
- O tempo de leitura é calculado por um plugin remark do projeto (`src/lib/remark-reading-time.mjs`), registrado nos dois `unified()`, o do Markdown e o do MDX. Ele grava o valor em `minutesRead`, que a página lê em `remarkPluginFrontmatter`.
  - **Conta:** o texto de nós `text` e `inlineCode`, inclusive dentro de headings, listas, links, citações e componentes MDX.
  - **Não conta:** blocos de código, fórmulas (`math` e `inlineMath`), HTML cru, frontmatter, `import`/`export` e expressões do MDX, atributos de componentes e `alt` de imagens.
  - **Palavra:** um trecho entre espaços com pelo menos uma letra ou um dígito.
  - **Resultado:** `max(1, ceil(palavras / 200))`.
- `hasCode` é calculado por um plugin remark do projeto (`src/lib/remark-has-code.mjs`), registrado nos dois `unified()`, depois do `remark-math`. Ele grava o booleano em `hasCode`, que a página lê em `remarkPluginFrontmatter`. O `PostLayout` só inclui o script de copiar quando `hasCode` é verdadeiro. O botão é criado pelo script, como melhoria progressiva; sem JavaScript não há botão.
  - **Conta:** nós `code` do mdast, com ou sem `lang` (`lang: null` é cerca sem linguagem), inclusive dentro de `blockquote` e de `list`/`listItem`.
  - **Não conta:** `inlineCode` nem `code` com `lang === "math"`.
- Tags são validadas pelo schema, com `^[a-z0-9-]+$` e até 6 por post, e o build falha fora disso; não há normalização. Um arquivo `src/data/tags.ts` opcional dá rótulo e descrição para as páginas de tag.
- A página `/tags/<tag>/` existe para cada tag de post publicado e lista todos os posts publicados com a tag, na ordem de `getPublishedPosts()`, sem paginação, com h1 `Tag: <tag>`. Não há página `/tags/`. As tags aparecem como links na página do post; os cards não mostram tags (T-56). As páginas de tag não têm barra.
- `/blog/` lista os posts publicados dos dois tipos, por data. `/artigos/` e `/prototipos/` listam o tipo, com o slug em `src/lib/kind.ts`; um tipo sem post publicado não tem página, e não há `/tipos/`. `/mais-votados/` lista, no navegador, os posts com pelo menos 1 voto. As quatro são inteiras, sem paginação e sem a barra de tipos. `/page/n/` responde 404, sem `_redirects`, e não entra no sitemap.
- Links internos usam barra final (`/blog/<slug>/`): sem ela, a Cloudflare responde 307 (T-05).

## 7. Cadernos marimo

O caderno é um arquivo marimo (`.py`) na pasta `notebooks/` do post, com as dependências no bloco PEP 723 dele, e abre no molab (Q18). O blog não exporta, não hospeda e não executa caderno, e a página do post não carrega Pyodide nem o runtime do marimo (RNF-03).

O modo inline foi adiado em 14/10/2026 (T-03, `specs/spikes/T-03-mdx-marimo.md`). O iframe no post saiu em 09/11/2026 (Q14) e a página própria em `/notebooks/` na T-96 (Q18); os textos anteriores do ADR-02 estão em `specs/adr/`.

### Processador Markdown e MDX

`astro.config.mjs` usa o processador `unified()` para Markdown e MDX:

```js
import pkClaro from './src/styles/shiki/pk-claro.json';
import pkEscuro from './src/styles/shiki/pk-escuro.json';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import svelte from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { remarkCitations } from './src/lib/remark-citations.mjs';
import { remarkReadingTime } from './src/lib/remark-reading-time.mjs';
import { remarkHasCode } from './src/lib/remark-has-code.mjs';
import { remarkNotebook } from './src/lib/remark-notebook.mjs';

const remarkPlugins = [remarkMath, remarkCitations, remarkReadingTime, remarkHasCode, remarkNotebook];
const rehypePlugins = [rehypeKatex];

export default defineConfig({
  site: process.env.SITE_URL ?? 'https://blog.exemplo.com',
  output: 'static',
  markdown: {
    shikiConfig: {
      themes: { light: pkClaro, dark: pkEscuro },
      defaultColor: false,
    },
    processor: unified({ remarkPlugins, rehypePlugins }),
  },
  integrations: [
    mdx({ processor: unified({ remarkPlugins, rehypePlugins }) }),
    svelte(),
    sitemap(),
  ],
  vite: { plugins: [tailwindcss()] },
});

```

As opções `markdown.remarkPlugins` e `markdown.rehypePlugins` estão depreciadas no Astro 7; os plugins vão dentro de `unified()`. O Shiki fica em `markdown.shikiConfig`, fora do `unified()`; o MDX herda essa opção (`extendMarkdownConfig` tem default `true`) e não repete `shikiConfig`. Temas próprios entram como objeto importado do JSON, não pelo nome. `themes` aceita o JSON importado, sem `with { type: "json" }` (confirmado na T-41). A T-41 trocou os temas embutidos por esses arquivos, porque o `github-light` ficava abaixo de 4,5 sobre `sheet`. Com `defaultColor: false`, cada token sai só com `--shiki-light` e `--shiki-dark`. `shikiConfig.transformers` tem um transformer próprio, `shikiCodeFrame()` de `src/lib/shiki-code-frame.mjs` (T-48), que envolve o `pre` numa moldura com a barra do nome do arquivo; o MDX herda o transformer sem repetir. A meta da cerca chega ao transformer em `this.options.meta.__raw`, e a regra do `title=` é a função pura `codeTitle` de `src/lib/code-title.ts`. `markdown.syntaxHighlight` permanece no padrão. O CSS do KaTeX entra por import de `katex/dist/katex.min.css` no `PostLayout`, sem CDN, e a home não o recebe.

### Caderno no molab

1. O autor chama `<Notebook src="./notebooks/<nome>.py" />` no MDX do post, onde quiser; com `gpu`, o link leva à prévia estática do molab, de onde o leitor com conta clica em "Run it now" e "Run on server" e escolhe a GPU no painel Compute (Q19). Um post com caderno é `.mdx`.
2. O componente monta o link a partir do caminho do arquivo no repositório: `https://molab.marimo.io/github/Pedroknoll/blog_pedro-knoll/blob/<branch>/src/content/posts/<slug>/notebooks/<nome>.py`, com `/wasm` no fim para rodar no navegador. O plugin `src/lib/remark-notebook.mjs`, registrado nos dois `unified()`, acha cada `<Notebook>` (importado com esse nome), confere que o `src` é `./notebooks/<nome>.py`, com o nome em `a-z`, `0-9`, `_` e `-`, e que o arquivo existe, e troca o `src` pelo caminho no repositório; o link sai de `molabUrl`, em `src/lib/notebook.ts` (T-18). Quebram o build: `src` fora dessa forma (`Caderno fora de ./notebooks/<nome>.py: <src> em <arquivo>`), arquivo que não existe (`Caderno não encontrado: <src> em <arquivo>`), componente importado com outro nome (`Caderno sem o caminho do repositório: <src> (importe o componente como Notebook)`) e ref com `/` (`NOTEBOOK_REF inválido: <ref>`). O `<branch>` vem da variável `NOTEBOOK_REF`: sem ela, `main` (produção, local e o job `build`); no build do preview, o commit do PR (`github.event.pull_request.head.sha`), e não o branch, porque o molab não abre caderno de branch com `/` no nome, nem com `%2F` (T-97), e os branches de post são `post/<slug>`. Na T-18, os links com o commit `a32301b` abriram no molab, no `/wasm` e na prévia estática. Na T-97, o link de um branch apagado quebrou na hora; o link do commit depois de apagado o branch do PR não foi medido.
3. Os dados do caderno ficam na pasta dele e são lidos com `mo.notebook_dir()` (na T-97, `mo.notebook_dir() / "public" / "pontos.csv"`) ou pelo caminho relativo à pasta do caderno: no `/wasm`, os arquivos do repositório ficam no disco do Pyodide, e o diretório de trabalho é a pasta do caderno. `mo.notebook_location()` não lê no `/wasm` (T-97).
4. O molab não aplica o `css_file` do caderno, nem no navegador nem no servidor (T-97): o caderno fica com o estilo do molab (na T-97, os títulos em `Lora, serif`), e a marca entra pelo cabeçalho da primeira célula (BRAND §9.7).
5. As saídas só aparecem na prévia estática do molab com o `__marimo__/session/` commitado (`marimo export session`; o `marimo export html` grava o mesmo arquivo); é opcional. A sessão é gerada pelo marimo e fica fora do Prettier (`src/content/posts/*/notebooks/__marimo__/` no `.prettierignore`, T-101) e da detecção de classes do Tailwind (`@source not "../content/posts/*/notebooks/__marimo__";` no `src/styles/global.css`, T-103): o JSON traz as classes das saídas do marimo, e a `dark:prose-invert` poria no CSS de todas as páginas uma regra dentro de `prefers-color-scheme: dark`. O comando é `uv run marimo export session --sandbox <caderno>`, que roda o caderno com as dependências do bloco PEP 723 dele; com `--no-sandbox`, um caderno que pede `numpy` saiu com código 1 e gravou a sessão com o `ModuleNotFoundError` (T-80). Com o caderno igual, ele pula o arquivo (`up-to-date`), e o `--force-overwrite` o regrava; cada export grava outro `random-id` no JSON, então a sessão só se exporta de novo quando o caderno muda.

No navegador, o caderno roda em Pyodide e só aceita pacotes com wheel WebAssembly; o `torch` e o treino pesado vão com `gpu`, que pede ao leitor uma conta no molab (Q19). O molab é um serviço gratuito de terceiros, com a versão do marimo dele (ADR-02).

### Ordem do build

```bash
pnpm build   # = astro build; o Pagefind indexa dist/blog/*/ no fim (T-22)

```

## 8. Visualizações interativas (Svelte + D3)

Cada figura usa o degrau mais baixo que explica o conceito. Os degraus 0 a 3 ficam no artigo; 4 e 5 ficam fora.


| Degrau | O que é                                                                 | Onde            |
| ------ | ----------------------------------------------------------------------- | --------------- |
| 0      | Texto e fórmula                                                         | Artigo          |
| 1      | Figura estática: SVG gerado no build, 0 JS                             | Artigo          |
| 2      | Figura em passos: botões Anterior/Próximo, no lugar de GIF             | Artigo          |
| 3      | Explorável: island Svelte com `client:visible` e dados pré-calculados  | Artigo          |
| 4      | Caderno marimo, no molab                                               | Fora do artigo: botão no texto |
| 5      | Caderno no molab com GPU (`gpu`, pede conta no molab)                   | Fora do artigo: botão no texto |


O mesmo componente de `src/components/viz/` sem `client:*` é figura estática (zero JS) e com `client:visible` é explorável. Nos dois, o SVG está no HTML desde o build. Cada gráfico é um componente Svelte 5 que usa módulos D3 só para cálculo e desenha o SVG no próprio template.

### Regras

- Importar módulos D3 avulsos (`d3-scale`, `d3-shape`, `d3-array`, `d3-format`), nunca o pacote `d3` inteiro (RNF-02).
- Proibido `d3-selection` para criar ou mudar elementos; o DOM é do Svelte. Exceção documentada: `d3-zoom`/`d3-drag` via action do Svelte.
- Dados vêm por props, importados no MDX ou no arquivo da figura a partir de JSON/CSV na pasta do post; nada de `fetch` em runtime. Se o dado não cabe nas props, a figura está no degrau errado.
- Dado que pede cálculo sai do `data/build.py` do próprio post, rodado na máquina do autor com `uv run scripts/build-data.py <pasta do post>` (sem argumento, roda todos). O `build.py` tem o próprio bloco PEP 723, lê as entradas de `data/raw/` e grava ao lado de si o JSON reduzido (floats com 3 casas, chaves ordenadas, `indent=2`, UTF-8 e LF): a serialização é dele, e o runner não toca nos bytes das saídas. O runner lista a pasta `data/` como o `pnpm check:data`, recusa arquivo gerado que não esteja no lock, apaga as saídas antigas, roda o script em processo próprio (`uv run --script`) e grava o `data/data.lock`, um JSON com `format` (2), `generator` (o `data/build.py` do post), `inputs` e `outputs` (caminho a partir da raiz → SHA-256 dos bytes; as entradas são o `build.py`, o `build.py.lock` quando existir e os arquivos de `raw/`; as saídas, o resto de `data/`) e `python`, só informativo. O runner não entra no lock: mudá-lo não invalida o dado de nenhum post. O CI não executa nenhum dos dois: o `pnpm check:data`, dentro do `pnpm lint`, refaz os hashes e falha com lock ausente ou inválido (inclusive no formato 1 ou com outro `generator`), script do post ou lock dele fora das entradas, caminho fora do lugar, lock sem saída, arquivo listado ausente, hash que não bate ou arquivo de `data/` fora do lock. Saída e lock são gerados: não se editam à mão e ficam fora do Prettier. Mudou a entrada ou o `build.py`, rode o runner de novo (T-73, T-79).
- Datas chegam como string ISO (é o que JSON e CSV entregam); o componente converte para `Date`. O autor não converte nada no MDX.
- Todo gráfico recebe `title` e `summary` (vira `aria-label`) e oferece "Ver dados" com a tabela (RNF-04).
- No degrau 3, a hidratação padrão é `client:visible`; `client:load` só com justificativa no PR. O `Stepper` e o `Explorable` só existem como island, com `client:visible`; a figura estática do mesmo desenho é a primitiva dentro do `Figure` (T-20).
- Cores pelos tokens da lista fechada, com as classes do Tailwind (`fill-ink`, `fill-highlight`…), que acompanham o tema. Os papéis de cor de toda figura estão na BRAND §9.8 (T-76): tinta nos elementos, folha nas células, `highlight` (sanguínea) no destaque único e na intensidade, e `accent` nunca dentro do `svg` da figura, só no controle; o `tests/e2e/viz.spec.ts` confere isso em todos os posts. No `Heatmap`, a intensidade é `fill-highlight` com `fill-opacity` em cinco degraus (0,2, 0,4, 0,6, 0,8 e 1), tirados de uma tabela pelo valor entre o menor e o maior peso da matriz; o destaque único é o contorno da linha escolhida, em `ink`. Sem número dentro das células: os valores ficam no "Ver dados" e no texto ao vivo. Sem `d3-scale-chromatic`, que devolve cores fora dos tokens (T-20).
- `.svelte` sem `client:*` em `src/components/viz/` é permitido: é o modo estático.
- Num post, cada figura fica num arquivo `figs/<Nome>.astro` da pasta dele, com o `Figure` e o desenho dentro e o `number` por prop, e o MDX só importa o arquivo e o chama (`<Nome number={n} />`). SVG escrito no MDX quebra: o Prettier põe cada `<text>` em linhas, o MDX faz de uma linha solta um `<p>`, e o `<p>` fecha o `svg` no navegador (T-80); o `pnpm check:svg`, no job `artifact-checks`, reprova a página (T-104). Um desenho que nenhuma primitiva faz pode ser um `.svelte` na mesma pasta `figs/`, com o contrato de `src/components/viz/AGENTS.md`; o mesmo desenho num segundo post vira primitiva, em tarefa.
- A geometria (posição de células, setas e cotas) fica em funções puras de `src/lib/viz/`, testadas no Vitest.
- Teto de 1.000 elementos SVG por figura, contando o `svg` e os descendentes. O `svg` raiz leva `data-viz`, e a verificação é `tests/e2e/viz.spec.ts`, sobre os posts publicados (T-19). Acima do teto, os dados são reduzidos no Python.
- O controle lê uma tabela pré-calculada e não recalcula modelo no navegador (INP, RNF-13).
- Passo a passo com botões Anterior/Próximo. Animação ligada à rolagem só em CSS, como melhoria progressiva, com `@supports` e `prefers-reduced-motion`. Sem GIF.
- Os controles de um explorável saem `disabled` no HTML do build e habilitam ao hidratar, sem mudar a altura da figura. A troca de cor usa `transition-colors`, e `motion-reduce:transition-none` a desliga com `prefers-reduced-motion` (T-20).
- Toda figura dentro de um `Figure.astro`, com legenda numerada, "Ver dados" e proporção reservada (CLS). Na figura estática, o `Figure` é dono do `svg` raiz e da grade; a `<figcaption>` é o último filho da `<figure>`, e o "Ver dados" vem num `<details>` logo depois dela. A proporção vem do `viewBox` e dos atributos `width` e `height`; a figura só encolhe. No explorável, o `Figure` vai no modo island (prop `island`, com `number`, `caption` e `data`): não desenha `svg` nem grade, e o island entra direto na `<figure>`, antes da `<figcaption>`, que segue como último filho. O `svg` raiz, a grade e os controles são do `.svelte`, com a proporção pelo `viewBox` e pelos atributos `width` e `height` dele (T-20). A prova da T-19 fica sem moldura; as figuras de prova estão na `fixture-mdx` (T-39).
- As primitivas são `.svelte` que desenham um `<g>` no sistema de coordenadas da raiz e entram autocontidas no slot do `Figure`. Um `.svelte` não recebe filhos do MDX dentro de um `svg`: o renderer os embrulha em `astro-static-slot` (T-72).
- Rótulos em IBM Plex Mono 400 e notas em IBM Plex Sans itálico, sem face nova (orçamento de fontes da §9).

### Contrato do componente

```svelte
<!-- src/components/viz/LineChart.svelte -->
<script lang="ts">
  import { scaleLinear, scaleUtc } from 'd3-scale';
  import { line } from 'd3-shape';
  import { extent } from 'd3-array';

  type RawPoint = { date: string | Date; value: number }; // string ISO vinda de JSON/CSV
  type Point = { date: Date; value: number };

  let { data, title, summary, width = 640, height = 320 }:
    { data: RawPoint[]; title: string; summary: string; width?: number; height?: number } = $props();

  const m = { top: 16, right: 16, bottom: 28, left: 40 };
  let hover = $state<Point | null>(null);

  const points = $derived<Point[]>(data.map((d) => ({ date: new Date(d.date), value: d.value })));
  const x = $derived(scaleUtc(extent(points, (d) => d.date) as [Date, Date], [m.left, width - m.right]));
  const y = $derived(scaleLinear(extent(points, (d) => d.value) as [number, number], [height - m.bottom, m.top]).nice());
  const path = $derived(line<Point>((d) => x(d.date), (d) => y(d.value))(points));
</script>

<svg data-viz="line-chart" viewBox="0 0 {width} {height}" role="img" aria-label={summary}>
  <title>{title}</title>
  <path d={path} fill="none" class="stroke-accent" stroke-width="2" />
  <!-- eixos, pontos e tooltip controlados por `hover`; legenda e "Ver dados" são do Figure.astro -->
</svg>

```

### Uso no post

```mdx
import LineChart from '~/components/viz/LineChart.svelte';
import serie from './data/latencia.json'; // [{ "date": "2026-10-01", "value": 120 }, …]

<LineChart client:visible data={serie} title="Latência p95 por dia" summary="Latência caiu de 120 ms para 45 ms após o cache." />

```

### Biblioteca inicial (Fase 2a)

O contrato do `LineChart` acima permanece como exemplo do padrão. `LineChart`, `BarChart` e `Scatter` entram quando um post pedir.


| Componente   | Uso típico                                      | Módulos D3             |
| ------------ | ----------------------------------------------- | ---------------------- |
| `Vector`     | Primitiva estática, só desenho                  | geometria em `src/lib/viz/` |
| `Matrix`     | Primitiva estática, só desenho                  | geometria em `src/lib/viz/` |
| `Tensor`     | Primitiva estática, com cota                   | geometria em `src/lib/viz/` |
| `Arrow`      | Primitiva estática, só desenho                  | geometria em `src/lib/viz/` |
| `Grid`       | Primitiva estática, só desenho                  | geometria em `src/lib/viz/` |
| `Figure`     | Moldura Astro e `svg` raiz da figura estática: legenda numerada, "Ver dados" e proporção reservada; no modo island, só a moldura | —            |
| `Heatmap`    | Primitiva: matriz de intensidade (atenção, confusão), em tinta com opacidade por degrau | geometria em `src/lib/viz/` |
| `Explorable` | Explorável: um controle deslizante escolhe a linha de uma tabela pré-calculada e alimenta o `Heatmap` | —                    |
| `Stepper`    | Passo a passo: Anterior/Próximo percorrem os passos de uma `Matrix` | —                      |


O `src/components/viz/AGENTS.md` junta esta seção e a seção 9.8 da BRAND.

## 9. Estrutura do repositório e convenções

Um único repositório com dois ambientes (Node e Python) que se encontram no `public/` e no `dist/`. A spec mora no próprio repo em `specs/`, para que mudanças de requisito e de código passem pelo mesmo PR.

```text
.
├── AGENTS.md                 # manual para agentes de código (Cursor lê este e os aninhados)
├── .cursor/skills/           # novo-post e as skills de bloco do post (T-80)
├── .github/
│   ├── workflows/ci.yml
│   └── pull_request_template.md   # campo "Requisitos afetados"
├── .node-version  ·  .python-version
├── specs/
│   ├── SPEC.md               # este documento
│   ├── ROADMAP.md            # tarefas, dependências, status e handoff
│   ├── BRAND.md              # identidade; em conflito de comportamento, esta spec ganha
│   ├── spikes/               # resultados dos spikes (T-03, T-04, T-05, T-78, T-97)
│   ├── arquivo/              # fases fechadas do ROADMAP, handoffs e revisões antigas da SPEC; só leitura
│   └── adr/                  # só ADRs substituídos; os vigentes ficam na seção 5
├── src/
│   ├── site.config.ts        # título, URL (SITE_URL) e autor
│   ├── content.config.ts
│   ├── content/comece-aqui.mdx   # página Comece aqui; editar é mudar só este MDX
│   ├── content/inscricao-confirmada.mdx   # texto da página de inscrição confirmada; editar é mudar só este MDX (T-116)
│   ├── content/posts/
│   ├── assets/avatar.jpg     # foto do autor; o astro:assets gera 176 px para a home e 56 px para o post (T-134)
│   ├── assets/fonts/         # IBM Plex local (woff2 das páginas, ttf da OG) e OFL.txt (T-95)
│   ├── assets/brand/         # símbolo e ícones; ver a árvore da marca abaixo
│   ├── components/
│   │   ├── ui/               # .astro: Card, ReadingList, TagList, PostRail, KindFilter
│   │   ├── viz/              # .svelte: primitivas e exploráveis; Figure.astro (AGENTS.md próprio, criado antes da T-19)
│   │   └── marimo/           # Notebook.astro, o botão do caderno (AGENTS.md próprio, criado antes da T-18)
│   ├── integrations/
│   │   ├── headers.ts        # gera dist/_headers no astro:build:done (CSP por rota)
│   │   └── pagefind.ts       # indexa dist/blog/*/index.html no fim do build (T-22)
│   ├── layouts/              # BaseLayout, PostLayout
│   ├── pages/
│   │   ├── index.astro
│   │   ├── comece-aqui.astro
│   │   ├── inscricao-confirmada.astro   # depois do double opt-in do Kit; noindex, fora do sitemap e do RSS (RF-24, T-116)
│   │   ├── page/[page].astro
│   │   ├── blog/[slug].astro
│   │   ├── blog/[slug]/og.png.ts   # ficha OG do post sem capa (RF-16, T-23)
│   │   ├── tags/[tag].astro
│   │   ├── tipos/[tipo].astro
│   │   ├── rss.xml.ts
│   │   ├── robots.txt.ts
│   │   └── api/catalogo.json.ts   # catálogo dos posts publicados; o público recebe 404 (T-121)
│   ├── lib/                  # getPublishedPosts, readingTime, seo, reading-list, og e og-image (T-23), giscus e post-comments (T-28), newsletter (T-116); viz/ (geometria pura)
│   └── styles/
│       ├── global.css
│       └── shiki/            # pk-claro.json, pk-escuro.json
├── worker/                   # Worker só para /api/* (T-121)
├── migrations/               # SQL do D1, 0001_votes.sql e 0002_vote_totals.sql (T-142)
├── scripts/
│   ├── build-data.py         # acha e roda o data/build.py de cada post; o CI só confere o lock (T-73, T-79)
│   └── lighthouse-scope.mjs  # o que o job lighthouse mede, pelo diff do PR ou do push (T-86)
├── public/
│   ├── favicon.svg
│   ├── favicon.ico
│   ├── favicon-16.png
│   ├── favicon-32.png
│   └── apple-touch-icon.png
├── tests/                    # vitest (unit) e playwright (e2e)
├── astro.config.mjs
├── giscus.json               # origens que podem embutir as discussões dos comentários (RF-19, T-28)
├── wrangler.jsonc
├── package.json  ·  pnpm-lock.yaml
└── pyproject.toml  ·  uv.lock

```

Arquivos da marca, sem `icon-192.png` e sem `icon-512.png`:

```text
specs/BRAND.md
src/assets/brand/pklog-simbolo{,-escuro,-currentcolor,-construcao,-pixel,-404}.svg
src/assets/brand/icones/aceno.svg
src/assets/brand/icones/icone-{artigo,prototipo,relogio,fogo,voto,rss}.svg
src/assets/brand/og-ficha.ts   (cores da ficha OG, T-23)
src/styles/shiki/pk-claro.json
src/styles/shiki/pk-escuro.json
public/favicon.svg · favicon.ico · favicon-16.png · favicon-32.png · apple-touch-icon.png
```

### Convenções

- **Commits:** Conventional Commits citando o requisito, ex.: `feat(post): lateral do cabeçalho com o título ao rolar [RF-04]`.
- **Branches:** `main` = produção; toda mudança via PR com preview. Nome de branch: `t-XX-descricao-curta`.
- **Componentes:** `.astro` para tudo que é estático; `.svelte` só quando houver estado no cliente. Exceção: em `src/components/viz/`, o mesmo `.svelte` sem `client:*` é figura estática (0 JS) e com `client:visible` é explorável.
- **Rotas:** em pt-BR (`/blog/`, `/artigos/`, `/prototipos/`, `/mais-votados/`, `/comece-aqui/`, `/tags/[tag]`), com `/blog/[slug]`. `/tipos/` e `/page/n/` não existem (T-123).
- **Alias:** `~/` aponta para `src/`.
- **Versões:** Node LTS fixado em `.node-version`; Python fixado em `.python-version`; marimo no grupo `dev` do `pyproject.toml`, travado no `uv.lock` (0.25.2, a versão do molab em 16/11/2026, T-74), para o `marimo check` e o uso local; o caderno roda no molab, com a versão do marimo de lá (ADR-02).
- **Mudança de spec:** PR que altera comportamento atualiza `specs/SPEC.md` no mesmo commit; o template de PR tem o campo "Requisitos afetados".

### Dependências pré-aprovadas

Um agente pode instalar, sem perguntar, as dependências abaixo, na versão estável atual. Qualquer outra exige pergunta (AGENTS.md, "Pare e pergunte").


| Área           | npm                                                                                                                                                                          | Python (uv)                                                       |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Núcleo         | `astro`, `@astrojs/mdx`, `@astrojs/markdown-remark`, `@astrojs/svelte`, `svelte`, `@astrojs/sitemap`, `@astrojs/rss`, `@astrojs/check`, `typescript`, `sharp` (serviço de imagem do `astro:assets`; com pnpm, precisa ser dependência direta) | `marimo`                                                          |
| Estilo         | `tailwindcss`, `@tailwindcss/vite`, `@tailwindcss/typography`                                                                                                                | —                                                                 |
| Conteúdo       | `remark-math`, `rehype-katex`, `katex`                                                                                                                                       | —                                                                 |
| Gráficos       | `d3-scale`, `d3-shape`, `d3-array`, `d3-format`, `d3-zoom`, `d3-scale-chromatic`                                                                                             | —                                                                 |
| Busca e deploy | `pagefind`, `wrangler`                                                                                                                                                       | —                                                                 |
| Qualidade      | `eslint`, `prettier` (e os plugins oficiais para Astro e Svelte), `svelte-check`, `vitest`, `@testing-library/svelte`, `@playwright/test`, `@axe-core/playwright`, `@lhci/cli`, `linkinator`, `@types/node` | `ruff`                                                            |

Dependências de notebook (numpy, torch etc.) e do `data/build.py` de cada post ficam no bloco PEP 723 do próprio `.py`, não no `pyproject.toml`. No `build.py`, com dependência, o `uv lock --script` grava o `data/build.py.lock` ao lado; ele se commita e entra nas entradas do `data.lock` (T-79). O `scripts/build-data.py` usa só a stdlib e não entra em lock nenhum; dependência nova nele é pergunta.

O `katex` é um só no `pnpm-lock.yaml`. O `rehype-katex` 7.0.1 e o `micromark-extension-math`, do `remark-math`, pedem `^0.16.0`; um `overrides` no `pnpm-workspace.yaml` os leva à versão do `katex` direto, de onde saem o CSS e as fontes do `PostLayout`. Desde o 0.18.0, que prefixou as classes internas, marcação e CSS de versões diferentes quebram as fórmulas. Ao subir o `katex`, o override sobe junto (T-68).

Fontes: a opção `fonts` no topo do `defineConfig`, estável desde o Astro 6, e não `experimental.fonts`. Com `fontProviders.local()`, o build lê de `src/assets/fonts/` IBM Plex Sans Condensed (600 normal; fallbacks `Metric Sans` e `sans-serif`), IBM Plex Sans (400 e 600 normal; 400 itálico; fallbacks `Metric Plex Sans` e `sans-serif`, com `optimizedFallbacks: false`) e IBM Plex Mono (400 normal; fallbacks `Metric Mono` e `monospace`), subset `latin` e `woff2`, e o site serve os arquivos de `/_astro/fonts/`, sem fonte de outra origem. Os arquivos são os do Fontsource 5.3.0 (`…/ibm-plex-sans@5.3.0/latin-400-normal.woff2` e os outros), com a licença OFL em `src/assets/fonts/OFL.txt`, e cada variante declara o `unicode-range` do subset `latin` que a API dava (T-95). O Astro nomeia a fonte local pelo hash do conteúdo, e a remota pelo hash da URL: trocar o arquivo muda o nome, e é isso que permite o cache longo de `/_astro/fonts/` (§10). Atualizar uma fonte é trocar o arquivo; os descritores da `Metric Plex Sans` saem do arquivo de cada face e são conferidos pelo `fonts.spec.ts`. Duas entradas a mais, `--font-og-display` (IBM Plex Sans Condensed 600) e `--font-og-mono` (IBM Plex Mono 400), leem só `ttf` para a imagem OG (RF-16, T-23): nenhuma página renderiza `<Font>` delas, e o leitor não baixa os dois arquivos, que ficam em `dist/_astro/fonts/`. A rota da OG os lê pelo `fontData` e pelo `experimental_getFontFileURL`. Com o `optimizedFallbacks` no padrão, o Astro gera, para cada face de uma família, uma face de fallback ajustada sobre `local("Arial")`, ou `local("Courier New")` na Plex Mono, sempre sobre a fonte regular e com as métricas do primeiro arquivo da família; essas fontes não existem no runner do CI (T-85). Por isso a Plex Sans Condensed e a Plex Mono têm, logo depois dessa face, as famílias `Metric Sans` e `Metric Mono`, declaradas no fim do `global.css`: uma `@font-face` só com `local()` de fontes de mesmas métricas (Liberation Sans e Arimo; Liberation Mono e Cousine; pelo nome completo e pelo PostScript), com peso, estilo e descritores iguais aos da face gerada, conferidos pelo F8 de `tests/e2e/fonts.spec.ts`. Não há arquivo de fonte novo, e preload e `font-display` não mudam. A Plex Sans não usa as faces do Astro: na reserva do 600 e do itálico, a Arial regular mudava a largura do texto (no canvas a 100 px, "negrito" media 309,3 na reserva e 329,2 na Plex 600) e a linha quebrava em outro ponto quando a fonte chegava (T-90). Ela tem a família `Metric Plex Sans`, no fim do `global.css`, com três faces só com `local()`: 400 normal (Arial, Liberation Sans e Arimo, com os descritores que o Astro gerava), 600 normal (Arial Bold, Liberation Sans Bold e Arimo Bold) e 400 itálico (Arial Italic, Liberation Sans Italic e Arimo Italic), pelo nome completo e pelo PostScript, com `size-adjust`, `ascent-override` e `descent-override` pela mesma conta do Astro (Capsize) sobre o arquivo de cada face e `line-gap-override: 0%`. O teste "fallback métrico da Plex Sans por face", de `tests/e2e/fonts.spec.ts`, exige a família logo depois da Plex Sans na pilha, as três faces com essa ordem de `local()` e, no canvas a 1000 px, a largura de uma frase na reserva a no máximo 1,5% da largura na face da Plex; a 100 px, o Chromium do CI arredonda a largura de cada glifo e o erro chega a 0,8 ponto. Na guarda de fontes, a família conta como reserva por estar na pilha. Preload só de IBM Plex Sans 400 normal. Os tokens `--font-display`, `--font-sans` e `--font-mono` apontam para as variáveis das famílias; componente e página usam o token, e a troca de `--font-sans` e `--font-mono` é o que põe a IBM Plex Sans no texto e a IBM Plex Mono no código. Pacotes `@fontsource/*` não entram nesta lista. Não se usa `fontProviders.google()`. No Lighthouse 12, os arquivos de fonte que a página baixava antes do LCP entravam na simulação do Lantern em HTTP/1.1, e `font-display` e preload não mudavam isso (T-52). O custo de um arquivo não era fixo: seguia os bytes e a página, e não o número de requisições; o mesmo arquivo de 24 KB subiu um post 300 ms e outro menos de 2 ms (T-54). As fontes do KaTeX também entravam no LCP dos posts com math (T-54, T-61). No Lighthouse 13.6.0 (T-94), o LCP simulado dos posts e das fixtures é igual ao FCP e não muda com os arquivos de fonte (cerca de 905 ms no CI, com as mesmas requisições e os mesmos bytes): o custo das fontes fica com os tetos e a guarda abaixo, e não com o LCP. Nas páginas de `pagesForTheme`, as faces da marca carregadas cabem nesta lista: Plex Sans 400 normal, Plex Sans 600 normal, Plex Sans 400 itálico, Plex Mono 400 normal e Plex Sans Condensed 600 normal. O teto das fontes da marca é 3 arquivos e 61.000 bytes na home, na página de tag e na página de tipo, e 5 arquivos e 110.000 bytes nos posts. A guarda é `tests/e2e/font-budget.spec.ts`, nas páginas que ela confere: a home, os posts publicados, a primeira página de tag e a primeira página de tipo. Ela conta à parte os `.woff2` do KaTeX, pedidos de `/_astro/` com nome que começa por `KaTeX_`, com teto de 6 arquivos e 107.000 bytes em todas essas páginas (T-89): admite `KaTeX_Main-Regular`, `KaTeX_Math-Italic` e `KaTeX_Size2`, o que o post B pede, e mais `KaTeX_Size1` (`\sum` inline), `KaTeX_Main-Bold` (`\mathbf`) e `KaTeX_AMS-Regular` (`\mathbb`), 106.788 bytes; o menor arquivo que gera requisição, a `KaTeX_Size4` (4.928 bytes), não cabe na folga. O teto sai do tempo até a math, que é quando chega o último `.woff2` do KaTeX: o CSS do KaTeX declara `font-display: block`, e a fórmula fica invisível até a fonte dela chegar. A medida é `node scripts/measure-katex-fonts.mjs <dist> <caminho>...`, fora do CI e sem gate: Chromium do Playwright no viewport móvel do Lighthouse, com rede e CPU limitadas pelo CDP no `mobileSlow4G` do Lighthouse 13.6.0 com o ajuste do throttling aplicado (562,5 ms de latência por requisição, 1474,56 kbps de descida, 675 kbps de subida, CPU 4×), mediana de 5. Nessa carga, toda página com fórmula mostra a math depois de 2000 ms (de 2349 a 2827 ms no `main`), porque a fonte chega no fim da cadeia HTML → CSS → `.woff2`; o custo de um arquivo a mais é lido em relação ao pior caso anterior. Na `fixture-formulas`, os 3 arquivos novos somaram 428 ms ao tempo até a math (2827 → 3255 ms), sem mudar o FCP, o LCP observado nem o último arquivo da marca (`specs/spikes/T-89-katex.md`). A `KaTeX_Size3`, abaixo de 4 KB, vem embutida no CSS como `data:` e não conta. As seis faces desse teto têm faces de reserva em `src/styles/katex-metric.css`, que o `PostLayout` importa logo depois do CSS do KaTeX (T-88, T-136): `KaTeX Metric Main` (normal e negrito), `KaTeX Metric Math` (itálico), `KaTeX Metric Size1` (normal), `KaTeX Metric Size2` (normal) e `KaTeX Metric AMS` (normal), só com `local()` (Liberation Serif, Times New Roman, Noto Serif e Droid Serif, no negrito as faces Bold delas), com `ascent-override` e `descent-override` iguais aos da face do KaTeX (Main 90% e 27%, Main-Bold 95% e 27%, Math 72% e 22%, Size1 85% e 35%, Size2 136% e 86%, AMS 100% e 46%, a `hhea` de cada `.woff2`, igual ao canvas a 100 px), `line-gap-override: 0%` e sem `size-adjust`. Elas entram logo depois da família do KaTeX nas 13 regras do CSS dele que declaram essas famílias (o `\mathbf` acha a face negrita pelo peso, sem regra própria) e não geram requisição; na guarda, contam como reserva do KaTeX, pelos nomes de `tests/e2e/katex-metric.ts`, e o teste "fallback métrico do KaTeX na fixture-mdx", de `tests/e2e/fonts.spec.ts`, confere a ascendente e a descendente de cada face, pelo estilo e pelo peso, contra a face do KaTeX, com 1 px de tolerância a 100 px. A largura dos glifos continua a da fonte de reserva, e um bloco centralizado ainda se move na horizontal quando a fonte chega. O Safari estável ainda não aplica os três descritores (MDN, 13/11/2026). Sem a reserva, com `\mathbb` no primeiro viewport do celular, a checagem de posição acusava o `span.mathbb` 3 px acima quando a `KaTeX_AMS` chegava (T-136). As famílias fora do teto, como `KaTeX_Caligraphic` e `KaTeX_Main-Italic`, não têm reserva; a tarefa que admitir uma delas traz a face junto. Com os 6 arquivos do KaTeX pedidos no primeiro viewport, eles disputam a banda com os da marca: na `fixture-mdx`, no Slow 4G do script, o último `.woff2` da marca chegou 500 ms depois (2604 → 3104 ms) e o tempo até a math foi de 2388 a 2898 ms, com FCP e LCP observado iguais (T-136). Qualquer outro `.woff2` fora de `/_astro/fonts/` reprova. Post que passe do teto do KaTeX pede uma tarefa que meça o custo do arquivo a mais antes de mudar o teto, com o mesmo script (T-61, T-89). O pior caso que os dois tetos admitem juntos, 5 arquivos da marca e 6 do KaTeX, tem URL na passada de fixtures do Lighthouse: a `fixture-formulas` (T-87, T-89). A math que pede outro arquivo do KaTeX, como `\mathcal` ou `\textit`, pede uma tarefa nova. A fonte de display não tem itálico declarado: um trecho em itálico num título usa o itálico que o navegador sintetiza, sem arquivo a mais (T-60).

## 10. Deploy, CI/CD e ambientes

O deploy roda no GitHub Actions, e não no build nativo da Cloudflare, porque o build precisa de Node e de Python com uv no mesmo job. O Wrangler envia o `dist/` pronto e o script do Worker.

### `wrangler.jsonc` (Static Assets e Worker só para `/api/*`)

```jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "blog",
  "main": "./worker/index.ts",
  "compatibility_date": "2026-10-06",
  "workers_dev": true,
  "preview_urls": false,
  "routes": [{ "pattern": "pedroknoll.com", "custom_domain": true }],
  "assets": {
    "directory": "./dist",
    "binding": "ASSETS",
    "not_found_handling": "404-page",
    "run_worker_first": ["/api/*"]
  },
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "blog-votes",
      "database_id": "01066d57-d585-4090-b1ce-392969a29445",
      "migrations_dir": "migrations"
    }
  ],
  "env": {
    "preview": {
      "preview_urls": true,
      "routes": [],
      "vars": { "VOTES_WRITE": "preview" },
      "d1_databases": [
        {
          "binding": "DB",
          "database_name": "blog-votes-preview",
          "database_id": "6e193f39-43ca-4a17-816b-c8e0628891da",
          "migrations_dir": "migrations"
        }
      ]
    }
  }
}
```

O `database_id` não é secret: sem token da conta, ele não abre o banco. Não há `cache`, e o nível de cima não tem `vars`: no Worker `blog`, o `VOTES_WRITE` só entra no `wrangler dev` dos testes, por `--var`. O GET e o POST de `/api/votes` respondem com `Cache-Control: no-store`. A Cache API (`caches.default`) ficou de fora: o Worker roda em todo pedido de `/api/*`, então ela não alivia os 100.000 pedidos por dia, e a contagem precisa chegar fresca ao botão (T-122) e às listas (T-123). Os headers da API estão em `worker/votes.ts`, porque o `_headers` não vale para a resposta do Worker.


A rota `pedroknoll.com`, com `custom_domain: true`, é o Custom Domain do Worker (Q4b): o `wrangler deploy` do merge cria o registro DNS e o certificado, e o `wrangler versions upload` do preview não publica rota. Com rota, o default de `workers_dev` passa a `false`; o `true` explícito mantém o `blog.p-giacometo.workers.dev` (T-27). O `preview_urls: false` desliga as Version URLs do Worker `blog`: omitir esse campo não altera a configuração que o Worker já tem na Cloudflare (T-140).

O `env.preview` é o Worker `blog-preview` (T-140). O `vars` e o `d1_databases` não passam do nível de cima para o ambiente, e o `routes` passa: por isso o bloco repete o D1, com o `blog-votes-preview` e as mesmas migrações, e põe `routes: []`, para o preview não tomar o Custom Domain. O `preview_urls: true` liga as Version URLs, e o `VOTES_WRITE: "preview"` deixa o POST gravar num host do `workers.dev` com a Origin `https://` do mesmo host. O sal é o secret `VOTE_IP_SALT` do próprio `blog-preview`, gravado uma vez com `wrangler secret put VOTE_IP_SALT --env preview`, e cada versão o herda. Com um `env` no arquivo, o `wrangler deploy` sem alvo avisa: o CI passa `--env=""` para a produção.

### Headers e redirecionamentos

A [doc da Cloudflare](https://developers.cloudflare.com/workers/static-assets/headers/) confirma `_headers` e `_redirects` em Static Assets, lidos do diretório de assets (`dist/`). Três regras dela orientam o desenho:

- Uma requisição que casa com várias regras herda os headers de todas. Header repetido tem os valores **unidos por vírgula**: duas CSPs viram uma lista, e o navegador aplica as duas (vence a mais restritiva).
- `! Nome-Do-Header` numa regra remove um header herdado de regra mais ampla.
- Limite de **100 regras** e 2.000 caracteres por linha.

Por isso o `_headers` é **gerado no build** pela integração `src/integrations/headers.ts`, no hook `astro:build:done`, escrevendo em `dist/_headers`:

1. Regra `/*` com `Strict-Transport-Security: max-age=63072000; includeSubDomains` (sem `preload`; decidir depois, Q4b), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()` e a CSP do site: `default-src 'none'; script-src 'self' 'wasm-unsafe-eval' https://static.cloudflareinsights.com` mais os hashes; `style-src 'self' 'unsafe-inline'; style-src-elem 'self'` mais os hashes; `style-src-attr 'unsafe-inline'; img-src 'self'; font-src 'self' data:; connect-src 'self' https://app.kit.com; frame-src https://giscus.app; base-uri 'none'; form-action https://app.kit.com; frame-ancestors 'self'`. Não usar `X-Frame-Options: DENY`. O `frame-src` é o iframe dos comentários (RF-19, T-28): o script que o cria é do site, e giscus.app não entra no `script-src` nem no `style-src`. O `form-action` é o envio da newsletter (RF-24, T-116): o POST vai a `app.kit.com/forms/<id>/subscriptions`, que responde 302 para `app.kit.com/forms/success`, a mesma origem; o clique no link de confirmação do e-mail não passa pelo `form-action`. O `connect-src` tem `https://app.kit.com` pelo mesmo envio, feito por `fetch` quando há JavaScript (T-138): o Kit responde 200 JSON, sem redirect, com `access-control-allow-origin: *`, e o pedido vai sem credencial. Os hashes `sha256` saem do `dist/` no próprio hook: todo `<script>` inline de JavaScript (clássico ou `module`; o `application/ld+json` não executa e fica fora) e todo `<style>` dos `.html` e dos `.svg` (o `favicon.svg` tem um, com o modo escuro). Um post novo com island ou script inline entra no build seguinte, sem lista à mão (RNF-14). Os atributos `style` do Shiki e do KaTeX mudam a cada post e passam por `style-src-attr 'unsafe-inline'`: `'unsafe-hashes'` não cabe na linha, porque o build de teste tem 106 valores distintos. O `'unsafe-inline'` do `style-src` só vale em navegador que não conhece `style-src-elem` e `style-src-attr`. O `font-src` tem `data:` porque o Vite embute o `KaTeX_Size3` no CSS. O `Permissions-Policy` nega os recursos que o site não usa e deixa o clipboard e o fullscreen no padrão do navegador: o botão de copiar usa `navigator.clipboard.writeText`. A origem `https://static.cloudflareinsights.com` é a do beacon do Web Analytics automático, que a Cloudflare injeta como `/beacon.min.js/v<versão>`: vai a origem, sem caminho, e o `connect-src` fica `'self'`, porque o beacon automático manda os dados para o `/cdn-cgi/rum` do próprio domínio (T-27).
2. O blog não hospeda caderno (Q18): nenhuma regra de `/notebooks/` e nenhuma origem do Pyodide. O `wasm-unsafe-eval` está no `script-src` do site todo, para a busca (T-22).
3. A regra de cache `/_astro/:file` (abaixo, T-91) e a regra `https://:version.:subdomain.workers.dev/*` com `X-Robots-Tag: noindex` (`robotsHeaders()`, T-27), que vale para a produção e os previews no `workers.dev`, e não para o domínio próprio.
4. O build falha se o arquivo passar de 100 regras (RNF-07) ou se uma linha passar de 2.000 caracteres.

A T-05 confirmou o detach: `! Content-Security-Policy` seguido de nova CSP no mesmo bloco entrega uma única CSP, com `wasm-unsafe-eval`, na rota do notebook; a página que embute o iframe fica só com a CSP global. Headers repetidos chegaram como linhas separadas, não unidos por vírgula; os testes da T-16 contam ocorrências. Ver `specs/spikes/T-05-headers.md`. O plano B, por Transform Rules, não foi usado: o detach funcionou, e elas exigem zona, que só existe desde a T-27 (`pedroknoll.com`, onde o `www` redireciona para a raiz por Redirect Rule da zona). Se o detach falhar, a alternativa são regras explícitas por rota (`/`, `/blog/*`, `/artigos/`, `/prototipos/`, `/mais-votados/`, `/tags/*`, `/_astro/*`…). O site não tem `_redirects`: nenhuma rota redireciona. Se um dia precisar, o arquivo vai em `public/`.

O `astro preview` e o `staticDistDir` do Lighthouse não aplicam o `_headers`; o `wrangler dev` aplica e é a medida local. O teste "rota sem notebook" de `tests/e2e/spec-11.spec.ts` lê o `dist/_headers`, confere os headers efetivos de cada página publicada e de uma fixture, aplica a CSP efetiva a cada página por `page.route` e exige zero violações (T-16).

### Ambientes


| Ambiente | Gatilho                         | URL                                                         | Drafts   |
| -------- | ------------------------------- | ----------------------------------------------------------- | -------- |
| Local    | `pnpm dev` / `npx wrangler dev` | `localhost:4321` / `:8787`                                  | Visíveis |
| Preview  | Cada PR                         | URL de versão do Worker `blog-preview`, comentada no PR     | Visíveis |
| Produção | Merge em `main`                 | `SITE_URL`: `https://pedroknoll.com` (Q4b, T-27)            | Ocultos  |


### Pipeline (`.github/workflows/ci.yml`)

1. **Setup:** pnpm, Node LTS, uv; cache de `~/.cache/uv` e `node_modules`.
2. **Lint e tipos:** `pnpm lint`, que começa pela guarda de codificação (`pnpm check:utf8`: todo arquivo de texto em `src/` é UTF-8 válido e sem BOM) e segue pelo frescor dos dados pré-calculados (`pnpm check:data`: o `data.lock` de cada pasta `data/` bate com os arquivos, sem rodar Python), `astro check`, `pnpm check:svelte` (o `svelte-check`, que confere os tipos dentro dos `.svelte`; roda depois do `astro check` porque precisa do `.astro/types.d.ts` que ele gera), `uv run ruff check` (nos cadernos, sem o `B018` e o `PLR1711`: a saída da célula é a última expressão, e o marimo grava `return` no fim de cada célula), `pnpm check:worker` (`wrangler types --check` e `tsc -p worker`) e, num passo próprio, `uv run marimo check --strict src/content/posts/*/notebooks/*.py`, em que um aviso também reprova (T-74).
3. **Testes unitários:** `vitest` em `src/lib`.
4. **Build de produção:** `pnpm build` sem `SHOW_DRAFTS`. Em seguida, `node scripts/check-no-fixtures.mjs` reprova o `dist/` com fixture, e um segundo build, `SHOW_FIXTURES=true pnpm build --outDir dist-fixtures`, gera o build de teste (artifact `dist-fixtures`): as páginas de produção mais as fixtures (T-39).
5. **Verificações do artefato:** três jobs sobre o `dist/` do passo 4 (artifact), em paralelo ao E2E. `artifact-checks` roda os links internos (`pnpm check:links`, linkinator com fragmentos), o JS por página (`pnpm check:js`) e as figuras (`pnpm check:svg`: nenhuma tag que tire o parser do SVG dentro de `<svg>…</svg>`, pela lista do HTML Standard, §13.2.6.5, T-104) no `dist/`, e os mesmos três no `dist-fixtures`; cada passo roda mesmo se o anterior falhar. `lighthouse` roda o Lighthouse CI com budgets na home e em cada post publicado, com a lista gerada do `dist/` pelo `lighthouserc.cjs` e 5 execuções por URL, e `lighthouse-fixtures`, em paralelo, em cada fixture do `dist-fixtures`, sem a home (`LIGHTHOUSE_SCOPE=fixtures`, T-39). O que eles medem sai do diff (T-86): o passo `Lighthouse scope` do build (`scripts/lighthouse-scope.mjs`, com a regra em `src/lib/lighthouse-scope.ts`) compara o commit com a base do PR (`pull_request.base.sha`) ou do push (`before`). Diff só em `src/content/posts/<slug>/`, sem `fixture-`: modo `posts`, e o `lighthouse` mede a home e esses posts (`LIGHTHOUSE_MODE=posts`, `LIGHTHOUSE_POSTS`), enquanto o `lighthouse-fixtures` roda sem medir, para o deploy não ficar `skipped`. Qualquer outro arquivo, diff vazio ou base não achada: modo `full`, tudo. Os relatórios ficam nos artifacts `lighthouse-report` e `lighthouse-report-fixtures` (14 dias). As regras do `dist/_headers` entram com a T-16; o `check:js` também conta cada island (T-19) (RNF-01/02/05/06/07).
6. **E2E:** Playwright + axe, só no Chromium, contra `astro preview` do build de teste do passo 4 (artifact `dist-fixtures`, servido como `dist/`), sem `SHOW_DRAFTS`, o que inclui o cenário de rascunhos.
7. **API:** o job `api` tem `needs: build`, baixa o `dist-fixtures` como `dist/` e roda `pnpm exec playwright test -c playwright.api.config.ts` contra `wrangler dev` com D1 local (`VOTES_WRITE=local`, sal `teste`). Sem `CLOUDFLARE_API_TOKEN` e sem o D1 remoto. O `playwright.config.ts` e `tests/e2e/` não entram nesse job (T-121).
8. **Deploy:** em PR, outro `astro build` com `SHOW_DRAFTS=true` e sem `SHOW_FIXTURES`, e passa ao build o commit do PR em `NOTEBOOK_REF` (`github.event.pull_request.head.sha`), para o link do caderno (T-18), seguido de `wrangler versions upload --env preview`, que sobe uma versão do Worker `blog-preview`, com o D1 `blog-votes-preview` e o sal dele, e gera a URL de preview. Em `main`, o deploy espera o E2E, o `lighthouse`, o `lighthouse-fixtures`, o `artifact-checks` e o `api`, e roda no GitHub Environment `production`, que só a `main` alcança. Antes do `wrangler deploy --env=""`, `wrangler d1 migrations apply DB --remote`, com `--env=""` e com `--env preview` (no CI a pergunta é pulada): uma migração nova chega aos dois D1 no merge, e o preview de um PR que a traz só a vê depois dele. O `VOTE_IP_SALT` de produção fica só no Worker `blog`: o `wrangler deploy` mantém os secrets que já existem, e o passo `Deploy` confere, pelo `wrangler secret list`, que ele está lá antes de publicar. Trocar o sal é `wrangler secret put VOTE_IP_SALT --env=""`, e muda o hash de quem já votou. O preview não usa o token, o D1 nem o sal de produção (T-140).

`SHOW_DRAFTS`, `SHOW_FIXTURES` e `NOTEBOOK_REF` não têm prefixo `PUBLIC_`: só o build as lê, e elas não devem ir para o cliente.

Segredos do repositório: `CLOUDFLARE_PREVIEW_API_TOKEN` (Account API token com escopo Specified Workers, só o `blog-preview`, no papel Editor; sem D1 e sem zona, T-140) e `CLOUDFLARE_ACCOUNT_ID`. Segredo do Environment `production`, com a regra de branch só para `main`: `CLOUDFLARE_API_TOKEN` (Account API token com o papel Workers · Editor, D1 Edit na conta desde a T-121, e, só na zona `pedroknoll.com`, Zone · Workers Routes · Write, para o Custom Domain no `wrangler deploy`, T-27). O `VOTE_IP_SALT` não está no GitHub: é secret dos Workers `blog` e `blog-preview`, um valor em cada. O D1 Edit do token de produção também aplica as migrações do `blog-votes-preview`. Variável: `SITE_URL`.

### Cache na edge

- `/_astro/:file`: `Cache-Control: public, max-age=31536000, immutable`. O placeholder casa só com o primeiro nível de `/_astro/`, onde o Vite põe o hash do conteúdo no nome. A Cloudflare aceita um splat por URL; a forma com dois `*` não vale. Use um placeholder por segmento.
- `/_astro/fonts/:file`: `Cache-Control: public, max-age=31536000, immutable` (T-95). As fontes são arquivos locais (§9), e o Astro põe no nome o hash do conteúdo. Um provedor remoto põe o hash da URL, e a fonte dele não pode entrar nessa regra: o `cache.spec.ts` exige que cada arquivo de `dist/_astro/fonts/` tenha os bytes de um arquivo de `src/assets/fonts/`.
- O `_headers` não distingue o status: um 404 numa URL de `/_astro/` também recebe o `immutable` (medido no preview da T-91).
- HTML: o padrão da Cloudflare já é `public, max-age=0, must-revalidate` com `ETag`; não precisa de regra.
- `/api/votes`: `Cache-Control: no-store`, no código do Worker. Sem `cache.enabled` e sem Cache API (T-121).

## 11. Critérios de aceite e testes

Uma tarefa só fecha quando seus cenários passam no CI. Os cenários abaixo cobrem os requisitos de maior risco; os demais usam o critério da tabela da seção 3.

### Cenários (Given/When/Then)

```gherkin
Funcionalidade: Caderno no molab [RF-08, RNF-03]
  Cenário: post sem caderno não carrega runtime
    Dado um post sem o componente Notebook
    Quando a página carrega
    Então nenhuma requisição casa com /pyodide|marimo/

  Cenário: post com caderno não carrega runtime
    Dado um post com o componente Notebook
    Quando a página carrega
    Então nenhuma requisição casa com /pyodide|marimo/

  Cenário: o botão aponta para o molab
    Dado um post com <Notebook src="./notebooks/<nome>.py" />
    Quando a página carrega
    Então o link é https://molab.marimo.io/github/Pedroknoll/blog_pedro-knoll/blob/<branch>/src/content/posts/<slug>/notebooks/<nome>.py/wasm
    E, com gpu, o mesmo link sem /wasm

  Cenário: caderno inexistente
    Dado um post com o componente Notebook apontando para um arquivo que não existe
    Quando o build roda
    Então o build falha citando o arquivo

Funcionalidade: CSP por rota [RNF-06, RNF-07]
  Cenário: rota sem notebook
    Dado o dist/_headers gerado
    Quando inspeciono os headers efetivos de / e de um post sem notebook
    Então o script-src contém wasm-unsafe-eval

Funcionalidade: Rascunhos [RF-11]
  Cenário: draft em produção
    Dado um post com draft: true
    Quando o build roda sem SHOW_DRAFTS
    Então o post não aparece na home, nas listas, nas páginas de tag, no RSS nem no sitemap

Funcionalidade: Gráfico acessível [RF-09, RNF-04]
  Cenário: leitor sem JavaScript
    Dado um post com um explorável com client:visible
    Quando JavaScript está desabilitado
    Então o SVG está presente no HTML com aria-label igual ao summary
    E os controles do explorável estão desabilitados

Funcionalidade: Figura estática [RF-09, RNF-02]
  Cenário: figura sem island
    Dado um post com uma figura sem client:*
    Quando a página carrega
    Então o SVG está no HTML
    E a figura não está dentro de um astro-island

Funcionalidade: Ordenação das listas inteiras [RF-02]
  Cenário: ordem gravada na URL
    Dado a página de uma tag com posts de datas diferentes
    Quando o leitor escolhe "Mais antigos" em "Ordenar por"
    Então a lista fica em ordem de data crescente
    E a URL ganha ?ordem=antigos, mantendo o ?tag= quando há filtro

  Cenário: votos indisponíveis
    Dado uma lista aberta com ?ordem=votados
    Quando o GET /api/votes falha
    Então "Mais votados" fica desabilitado
    E ?ordem= sai da URL e a lista fica por data

Funcionalidade: Índice do post [RF-26, RNF-01]
  Cenário: índice sem JavaScript
    Dado um post com pelo menos 2 h2, numa largura de lg em diante
    Quando JavaScript está desabilitado
    Então o nav "Neste artigo" tem um link por h2, na ordem do texto
    E cada link leva à âncora do seu h2
    E nenhum item tem aria-current

  Cenário: o índice não desloca o texto
    Dado um post com pelo menos 2 h2, numa largura de lg em diante
    Quando o script do índice roda
    Então o primeiro h2 e o topo do índice não mudam de posição em 3 px ou mais

  Cenário: post sem índice
    Dado um post com menos de 2 h2
    Quando a página carrega
    Então o nav "Neste artigo" não existe

Funcionalidade: Comentários [RF-19, RNF-06]
  Cenário: carregamento lazy
    Dado um post com a seção de comentários abaixo da tela
    Quando a página carrega
    Então nenhum pedido vai para giscus.app
    E, quando o leitor rola até a seção, nasce o iframe de https://giscus.app/pt/widget com o slug do post como termo

  Cenário: tema
    Dado o iframe dos comentários carregado no tema claro
    Quando o leitor escolhe a lua
    Então o widget recebe setConfig com o tema noborder_dark

Funcionalidade: Newsletter [RF-24, RNF-06]
  Cenário: formulário sem o script do Kit
    Dado a home ou um post
    Quando a página carrega
    Então há um formulário POST para https://app.kit.com/forms/<id>/subscriptions com um só campo, email_address
    E nenhum pedido vai a um domínio do Kit

  Cenário: envio em segundo plano
    Dado a CSP efetiva do dist/_headers e JavaScript ligado
    Quando o leitor envia um e-mail e o Kit responde 200 JSON com status success
    Então o POST vai ao Kit por fetch, com Accept: application/json e sem cookie, sem violação de CSP
    E o botão fica desabilitado durante o envio
    E a mensagem Quase lá, falta pouco! ocupa o card inteiro, na cor success, e recebe o foco, sem sair da página e sem CLS

  Cenário: falha cai no envio normal
    Dado JavaScript ligado
    Quando o pedido ao Kit falha (erro HTTP, status failed ou rede)
    Então o form segue pelo envio normal e o leitor chega à página do Kit

  Cenário: envio sem JavaScript
    Dado a CSP efetiva do dist/_headers e JavaScript desligado
    Quando o leitor envia um e-mail
    Então o POST vai ao Kit sem violação de CSP

  Cenário: inscrição confirmada
    Dado /inscricao-confirmada/?ck_subscriber_id=123
    Quando a página carrega
    Então ela mostra Inscrição confirmada. com noindex, sem canonical e sem script próprio
    E a página não está no sitemap nem no RSS

```

Os cenários do índice são da T-129: os dois primeiros na `fixture-mdx` (4 h2) e o "post sem índice" na `fixture-sem-titulos` (só parágrafos).

O RF-23 é testado em `tests/e2e/post-actions.spec.ts` (T-130), na `fixture-mdx` e, para o post curto sem índice, na `fixture-sem-titulos`.

O RF-19 é testado em `tests/e2e/comments.spec.ts` (T-28), na `fixture-mdx`: a seção depois dos relacionados e sem pedido a giscus.app no carregamento, o iframe ao rolar (o `src` do widget e a altura do `resizeHeight`), o tema escuro por `setConfig`, a sessão que sai da URL e o aviso sem JavaScript. O widget é um stub (`tests/e2e/giscus.ts`), e os specs que percorrem as páginas ou rolam até o fim do post bloqueiam giscus.app (`blockGiscus`): nenhum teste depende do widget de verdade. A URL do widget, a sessão e as mensagens estão no Vitest (`tests/unit/giscus.test.ts`).

A prova de tipo só com rascunho está no Vitest (`tests/unit/kind.test.ts`): o cenário Rascunhos acima continua no E2E para o post não aparecer na home, nas listas e nas tags.

Os cenários do caderno são testados na `fixture-mdx`, que chama o caderno de prova `notebooks/prova.py` duas vezes, sem e com `gpu` (T-74). Os três primeiros estão no grupo "Caderno no molab" de `tests/e2e/spec-11.spec.ts`, contra o build de teste, com a ref `main`: o post sem caderno é a `fixture-md`, e o teste conta as requisições com `page.on("request")` e exige ter visto a página e o CSS dela. O "caderno inexistente" é o teste unitário "quebra o build com caderno inexistente" de `tests/unit/notebook.test.ts`, que chama o plugin do build. O "rota sem notebook" confere também a `fixture-mdx`, que tem caderno. O botão do caderno fica fora da prosa (`not-prose`): o T2 de `tests/e2e/theme.spec.ts` exige `accent` só dos links da prosa e confere as cores dos dois botões (BRAND §9.6).

Os cenários "Gráfico acessível" e "Figura estática" são testados nas figuras de prova da `fixture-mdx` (T-39): o primeiro em `tests/e2e/explorable.spec.ts` ("moldura, dados e controles no HTML") e em `tests/e2e/viz.spec.ts` ("figura nos dois modos no HTML, sem JavaScript"); o segundo em `tests/e2e/figure.spec.ts` ("moldura com legenda e dados") e no mesmo teste do `viz.spec.ts`.

### Pirâmide de testes


| Nível      | Ferramenta                                                                   | O que cobre                                                                                                                                      |
| ---------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Unit       | Vitest                                                                       | `src/lib` (ordenação, filtros, `SHOW_DRAFTS` ligado e desligado, readingTime, SEO), as funções do `_headers` em `src/integrations/headers.ts`, helpers de escala |
| Componente | Vitest + `@testing-library/svelte`                                           | Props e estados dos gráficos                                                                                                                     |
| Caderno    | `marimo check`                                                               | O caderno é um marimo válido: `uv run marimo check --strict` no job `lint` (T-74)                                                                |
| E2E        | Playwright + axe-core                                                        | Cenários acima, navegação, busca, tema                                                                                                           |
| Artefato   | Lighthouse CI, JS por página e por island, link checker, regras do `_headers`, tags que fecham o `svg` (`check:svg`) | RF-09, RNF-01, 02, 05, 06, 07                                                                                                                           |


Testes de funcionalidade rodam na fixture (T-39), nunca num post publicado: editar ou apagar um post não quebra teste. Checagens de qualidade (Lighthouse, axe, links, JS por página e as figuras pelo `check:svg`) rodam em todo post publicado e em cada fixture do build de teste, sem lista escrita à mão (RNF-14, T-77, T-39); o Lighthouse, quando o diff fica só em pastas de post publicado, mede a home e esses posts, sem as fixtures (T-86). Na mesma lista do Lighthouse, `tests/e2e/quality.spec.ts` segura os `.woff2` de `/_astro/` até a primeira pintura, no viewport móvel do Lighthouse (412 × 823, `deviceScaleFactor` 1,75), e reprova se um elemento visível muda 3 px ou mais na vertical quando as fontes chegam, o limite do Chrome na Layout Instability API (T-85). A `fixture-mdx` põe nesse viewport uma fórmula inline e outra em bloco, e um teste do mesmo arquivo exige as duas acima de 823 px, para a prova do KaTeX não sair dele (T-88). A `fixture-formulas` põe ênfase, negrito e código inline no primeiro parágrafo, e outro teste exige os três nesse parágrafo acima de 823 px (T-90). A medida é a posição, e não o `PerformanceObserver` de `layout-shift`, que não entregou entradas no Chromium do Playwright, nem no headless shell nem no canal `chromium`.

### Definition of Done

A Definition of Done fica no `AGENTS.md`, por trilha: post, tarefa leve e tarefa completa.

## 12. Roadmap

As tarefas, dependências, gates e o status de cada uma estão em `specs/ROADMAP.md`; as das Fases 0 a 3, já fechadas, estão em `specs/arquivo/roadmap-fases-0-a-3.md`. Cada tarefa é uma unidade de PR e cita os IDs de requisito desta spec que entrega; esta spec define o quê, o roadmap define a ordem.

A Fase 0 matou o maior risco (integração do marimo) antes das features. A Fase 2 se divide em 2a (storytelling visual), 2b (base para conteúdo) e 2c (cadernos marimo), cada uma com o seu gate. O lançamento (Gate 3) acontece quando um post pode ser publicado sem mudar arquivo fora da pasta dele (RNF-14), com o domínio próprio e os headers de segurança. O caderno é complemento opcional de qualquer post e abre no molab, pelo componente `Notebook` (Q18). O modo inline foi adiado na T-03, o iframe no post saiu na T-71 e a página própria do caderno, na T-96. Os requisitos Should e Could ficam para depois do lançamento.

## Fontes

Conferidas em 09/10/2026.

- [Upgrade to Astro v7](https://docs.astro.build/en/guides/upgrade-to/v7/): Vite 8, compilador Rust, Sätteri como padrão, `compressHTML: 'jsx'`, `src/fetch.ts` reservado
- [Markdown in Astro](https://docs.astro.build/en/guides/markdown-content/): `markdown.processor` com `unified()` ou `satteri()`
- [Content Loader API](https://docs.astro.build/en/reference/content-loader-reference/): opções do `glob()`, incluindo `generateId`
- [astro/zod](https://docs.astro.build/en/reference/modules/astro-zod/): re-export do Zod 4
- [Syntax Highlighting](https://docs.astro.build/en/guides/syntax-highlighting/): `markdown.shikiConfig` com `themes`
- [Zod 4: migration guide](https://zod.dev/v4/changelog): `z.url()`, parâmetro `error`, `z.strictObject()`
- [Deploy your Astro Site to Cloudflare](https://docs.astro.build/en/guides/deploy/cloudflare): Workers recomendado, `wrangler.jsonc`
- [Cloudflare Workers: Headers](https://developers.cloudflare.com/workers/static-assets/headers/): `_headers`, união por vírgula, detach com `!`
- [Cloudflare Workers: Limits](https://developers.cloudflare.com/workers/platform/limits/): 25 MiB por arquivo, 20.000 arquivos, 100 regras de `_headers`
- [Workers vs. Pages (compatibility matrix)](https://developers.cloudflare.com/workers/static-assets/compatibility-matrix): Cloudflare
- [molab](https://docs.marimo.io/guides/molab/): caderno a partir do GitHub, `/wasm`, prévia estática, servidor com GPU e painel Compute (lida em 16/11/2026, na T-97; o comportamento medido está em `specs/spikes/T-97-molab.md`)
- [HTML Standard, §13.2.6.5](https://html.spec.whatwg.org/multipage/parsing.html#parsing-main-inforeign): as tags que tiram o parser do SVG, a lista do `check:svg` (lida em 17/11/2026, na T-104)
- [huggingface/blog](https://github.com/huggingface/blog): referência de modelo de autoria


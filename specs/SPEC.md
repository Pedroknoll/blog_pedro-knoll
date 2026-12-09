# SPEC — pk.log

Fonte de verdade do site: cada requisito tem um ID (`RF-xx`, `RNF-xx`, `ADR-xx`, `Px`), cada tarefa do `ROADMAP.md` aponta para IDs, e nenhuma feature entra no código sem estar aqui. Este arquivo diz o que o site faz e como se aceita, com a forma de cada componente. A identidade (nome, símbolo, paleta, tipografia, ícones, voz) está no `BRAND.md`; o como fazer, no código, no `.claude/CLAUDE.md`, nos `CLAUDE.md` aninhados e em `.claude/rules/`.

## 1. Visão geral

Blog técnico estático, de um autor, em pt-BR e com cada post também em inglês. Cada post pode trazer figuras, visualizações interativas e cadernos marimo, que abrem no molab. A Cloudflare serve os arquivos, com custo de hospedagem perto de zero.

### Objetivos

- Posts em Markdown e MDX, com listas, tags, data e tempo de leitura.
- Cada post em pt-BR e em inglês, com a interface nos dois idiomas (P5, ADR-08).
- Cadernos marimo executáveis, abertos no molab, sem servidor Python do blog.
- Figuras em Svelte: sem `client:*`, SVG no HTML e 0 JS; com `client:visible`, explorável.
- Deploy a cada push, com preview por pull request.

### Não-objetivos (v1)

- Login, posts da comunidade e comentários nativos.
- CMS visual: a autoria é pelo Git.
- Código Python no servidor do blog ou GPU própria.
- Peças gráficas fora do site (YouTube, rede, slide, certificado, adesivo).
- Manifesto PWA.

### Personas

| Persona | Precisa de | Sucesso |
| --- | --- | --- |
| Leitor | Ler no celular, em português ou em inglês, achar posts por tag, rodar o exemplo | Página em < 2 s em 4G; caderno roda sem instalar nada |
| Autor | Escrever em Markdown e caderno, revisar a tradução que a skill entrega, ver o preview antes de publicar | Do `git push` ao preview em < 5 min |
| Mantenedor | Pouca manutenção, custo previsível | Build verde, US$ 0 de hospedagem |

### Métricas de sucesso

- Lighthouse ≥ 95 nas quatro categorias, na home e em cada post publicado, nos dois idiomas, no passe semanal (RNF-01).
- JavaScript inicial ≤ 50 KB gzip em página sem island (RNF-02).
- Caderno interativo em ≤ 10 s no molab, em desktop com banda larga.

## 2. Premissas

| # | Premissa | Por quê | Se estiver errada |
| --- | --- | --- | --- |
| P1 | Site 100% estático (`output: 'static'`), sem adapter SSR | Blog não precisa de render por pedido | Adicionar `@astrojs/cloudflare` (ADR-05) |
| P2 | Cloudflare Workers com Static Assets, não Pages | Recomendação do Astro e da Cloudflare para projeto novo | Trocar só o passo de deploy |
| P3 | Svelte é só a UI interativa; as content collections são do Astro | Collections são recurso do Astro | — (ADR-03) |
| P4 | Autoria pelo Git: Markdown, MDX e cadernos `.py` no repositório | O modelo do [huggingface/blog](https://github.com/huggingface/blog) | CMS headless com live collections |
| P5 | Cada post em pt-BR, o idioma principal, na raiz, e em inglês sob `/en/`; a interface nos dois (ADR-08) | Alcance global desde o lançamento; o site ainda não saiu, e as URLs mudam sem custo | Tirar o `/en/` do build e levar `/en/*` ao original por uma Redirect Rule da zona |
| P6 | pnpm para JS e uv para Python | O uv roda o `data/build.py` dos posts e o `marimo check` | — |
| P7 | Um autor, bem abaixo de 1.000 posts | Listas inteiras, sem paginação, e busca num arquivo estático | Paginar e indexar de outro jeito |

## 3. Requisitos funcionais

A v1 entrega os 10 requisitos Must; os outros entram por prioridade, sem bloquear o lançamento. Um ID removido não se reusa.

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-01 | Home com saudação e três faixas | Must |
| RF-02 | Listas por tipo e páginas de tag | Must |
| RF-04 | Página do post | Must |
| RF-06 | Bloco de código com Copiar | Must |
| RF-07 | Matemática LaTeX | Must |
| RF-08 | Caderno marimo no molab | Must |
| RF-09 | Figuras e visualizações | Must |
| RF-10 | RSS e sitemap | Must |
| RF-11 | Rascunhos só no preview | Must |
| RF-12 | SEO por página | Must |
| RF-14 | Comece aqui | Should |
| RF-15 | Busca estática | Should |
| RF-16 | Imagem OG gerada | Should |
| RF-17 | Tema claro e escuro | Should |
| RF-18 | Posts relacionados | Could |
| RF-19 | Comentários pelo Giscus | Could |
| RF-22 | Avisos (`Callout`) | Should |
| RF-23 | Voto e compartilhar no post | Should |
| RF-24 | Newsletter | Should |
| RF-25 | Votos anônimos | Should |
| RF-26 | Índice do post | Should |

Medidas em px são CSS; `sm`, `md` e `lg` são os breakpoints do Tailwind (640, 768 e 1024 px). Cor por token (BRAND §4), fonte pelo papel (BRAND §5): display é a IBM Plex Sans Condensed 600, texto a IBM Plex Sans, mono a IBM Plex Mono 400.

### Elementos comuns

- **Idioma:** toda página existe em pt-BR e em inglês (P5, ADR-08), com a mesma forma, e o `<html>` leva `lang="pt-BR"` ou `lang="en"`. O texto da interface citado nesta seção é o do pt-BR; o do inglês fica num dicionário por idioma em `src/i18n/`, na voz em inglês da BRAND §10. Cada RF diz o que muda de estrutura no inglês (rotas, títulos, formato). Um trecho que fica em outro idioma na página leva o `lang` dele (WCAG 3.1.2). Os parâmetros `?tag=` e `?ordem=` são os mesmos nos dois idiomas.
- **Largura:** o conteúdo fica em 72rem (`max-w-site`); header, footer e laterais alinham a ela.
- **Links e foco:** o foco visível é um contorno de 2 px em `accent`, afastado 3 px. Link da prosa em `accent`, com sublinhado de 1 px afastado 3 px.
- **Rótulo de seção:** `/ NOME`, mono 12 px, maiúsculas, letter-spacing 0,1em, tinta, sobre um filete de 1 px em tinta, 8 px abaixo do texto; abaixo de `sm`, 15 px e filete de 2 px. Abre as faixas da home, a `/ LISTAGEM`, o `/ RANKING`, os relacionados e os comentários.
- **Header:** fundo `surface`, filete `line` embaixo e 0,75rem de respiro. A assinatura (BRAND §3) à esquerda; depois, nesta ordem, `Comece aqui`, `Artigos`, `Protótipos`, o botão de busca (RF-15), com a lupa a 1,5rem do último link, o controle de tema (RF-17), separado da busca por um filete vertical `line` de 1 × 16 px, decorativo, a 0,75rem do texto da busca e do controle, e o seletor de idioma, separado do tema por um filete igual; sem JavaScript, o filete entre a busca e o tema some com os dois, e o do idioma fica. Links sem ícone, em mono 12 px, maiúsculas, letter-spacing 0,12em, grafite, `accent` no hover e no foco, alvo de 44 px e 1,5rem entre eles; o da página atual fica em tinta, com sublinhado de 2 px e `aria-current="page"`. `Artigos` e `Protótipos` só aparecem com post publicado do tipo, embora as duas listas existam sempre (RF-02). De `md` em diante, uma linha; abaixo, duas, sem menu e sem JavaScript: em cima a assinatura, a busca, o tema e o idioma; embaixo, depois de um filete `line`, os links, com rolagem horizontal.
- **Seletor de idioma:** um link para a mesma página no outro idioma, `EN` nas páginas em pt-BR e `PT` nas em inglês, na forma dos links do header (mono 12 px, maiúsculas, letter-spacing 0,12em, grafite, `accent` no hover e no foco, alvo de 44 px). O nome acessível começa pelo texto visível (`EN, English` e `PT, Português`, WCAG 2.5.3), com o `lang` e o `hreflang` do destino. Sem bandeira, sem JavaScript e sem redirecionar pelo idioma do navegador. Numa página sem par no outro idioma, leva à home dele: a 404, um post sem tradução ou uma tag sem post no outro idioma. A `/inscricao-confirmada/` e a `/en/subscription-confirmed/` são par uma da outra.
- **Footer:** filete `line` em cima e 1,5rem de respiro. `Pedro Knoll · 2026`, com o ano do build, em mono 12 px, maiúsculas, grafite, à esquerda; `RSS`, `GitHub`, `LinkedIn` e `YouTube` à direita, como os links do header, mas a 1,25rem um do outro; o `RSS` leva ao feed do idioma da página (RF-10). Abaixo de `sm`, empilhados.
- **Link com cara de botão:** um `<a>` com fundo tinta, texto papel, mono 14 px, 44 px de altura, 20 px de respiro lateral, cantos retos, sem sombra; sublinhado afastado 3 px só no hover e no foco.
- **Página 404:** a ilustração da folha arrancada (BRAND §3, decorativa), o h1 `Esta página foi arrancada do caderno.`, o texto `O endereço pode ter mudado, ou esta página ainda não foi escrita. O resto do caderno continua aqui.` e o link com cara de botão `Voltar ao início`, para `/`. A 404 em inglês é o `/en/404.html`, com a ilustração em inglês e o botão para `/en/`: a Cloudflare serve o `404.html` mais próximo do caminho pedido (`not_found_handling: "404-page"`).
- **Item curto** (Recentes da home e Comece aqui): um `article` em grade. De `sm` em diante, três colunas no centro vertical: a data (6,5rem), o título e o tempo; abaixo de `sm`, empilhados. Nos relacionados, só a data e o título, sem o `NOVO` e sem o tempo.
- **Item completo** (listas inteiras): de `sm` em diante, a data (6,5rem), a miniatura em `/prototipos/` (6rem), o título com a `description` embaixo e uma coluna fixa de 7,5rem com o tempo e, embaixo, os votos, para os votos não mudarem a largura do título; vão de 1,5rem. Abaixo de `sm`: a data com o `NOVO` ao lado, o título, a descrição e uma linha com o tempo, `·` e os votos; em `/prototipos/`, a miniatura à esquerda. O título é h3.
- **Partes do item:**
  - Data `21.out.2026` (`21.oct.2026` em inglês, RF-04), mono 12 px, lápis.
  - `NOVO` no post publicado hoje ou nos 6 dias anteriores, pela data UTC, calculado no navegador num lugar reservado no HTML, sem deslocar a lista; sem JavaScript, sem rótulo. Mono 12 px, maiúsculas, grafite, abaixo da data de `sm` em diante (pendurado, sem mudar o centro do item) e ao lado dela abaixo de `sm`.
  - Título em display, entrelinha 1,2, `text-wrap: balance`: 20 px abaixo de `sm` e 26 px de `sm` em diante.
  - Descrição: a `description`, até 2 linhas, texto 16 px, entrelinha 1,5, grafite.
  - Tempo: o relógio de 12 px e `11 minutos` (`1 minuto`), mono 12 px, lápis; "de leitura" só para leitor de tela e no `title`.
  - Votos: `▲ N votos` (`1 voto`), mono 12 px, na cor do tempo, só com 1 voto ou mais, sem deslocar a lista.
  - Miniatura: o `cover` recortado, decorativo, 96×72 de `sm` em diante e 72×54 abaixo; sem capa, um bloco `sheet`.
  - O item não mostra tags, tipo nem hachura.
- **Toque, hover e foco do item:** o link do título cobre o item inteiro; tempo e votos não interceptam o toque. No hover e no foco, a linha ganha fundo `sheet` e o título vai para `accent`, sem sublinhado e sem esmaecer os outros itens; data e tempo passam a grafite (lápis não é texto pequeno sobre folha clara, BRAND §4). Sem transição com `prefers-reduced-motion`.
- **Lista:** itens separados por `divide-line`, só com respiro vertical: 1,25rem abaixo de `sm` e 2rem de `sm` em diante.

### RF-01 Home com saudação e três faixas

- **Grade:** de `lg` em diante, a saudação numa lateral sticky de 15rem à esquerda, com 6rem de vão até as faixas, e 56 px de respiro em cima; abaixo de `lg`, a saudação em cima das faixas.
- **Saudação**, só na home:
  - A foto (`site.author.avatar`), redonda, contorno de 1 px em `line`, 88 px de `lg` em diante e 72 px abaixo, com alt `Foto de Pedro Knoll` e largura e altura no HTML.
  - O h1 `Olá, eu sou o Pedro.`, em texto 400, só "Pedro" em display; `clamp(2.4rem, 4.4vw, 3.5rem)` abaixo de `lg` e 36 px de `lg` em diante. Duas linhas fixas no HTML (`Olá, eu sou` e `o Pedro.`), para a troca de fonte não mover o h1. A mão (`aceno.svg`, 32 px, `aria-hidden`) fica no fim, depois do ponto.
  - O texto `Aqui documento meus aprendizados e experimentos sobre Inteligência Artificial.`, 18 px, entrelinha 1,55, grafite, até ~46 caracteres por linha.
  - Abaixo, `GitHub`, `LinkedIn` e `YouTube` (`site.author`), sem seta, numa linha, separados pelo filete do header (vertical, `line`, 1 × 16 px, decorativo, a 0,75rem do texto de cada lado), mono 14 px, tinta, `accent` no hover e no foco, alvo de 44 px, na mesma aba.
- **Faixas:** `/ RECENTES` na largura da coluna; abaixo, `/ MAIS VOTADOS` e `/ PROTÓTIPOS` lado a lado de `lg` em diante e empilhadas abaixo. Sem destaque, paginação, barra de tipos ou busca.
  - `/ RECENTES`: os 5 posts mais recentes, dos dois tipos, no HTML, com o item curto, sem votos.
  - `/ MAIS VOTADOS`: o top 10 (RF-25), montado no navegador a partir de um catálogo no HTML e do GET `/api/votes`. Item: a posição (`01`, `02`…; o empate divide a posição, e a seguinte pula: `01, 02, 02, 04`) em mono, o título e `▲ N votos` em tinta (o voto é o dado principal), sem data nem tempo; a contagem sai `–` no HTML e o script a troca. Sem JavaScript ou sem a API, `O ranking precisa de JavaScript.`; sem voto, `Nenhum voto ainda.`, e a faixa fica, para o link não sumir.
  - `/ PROTÓTIPOS`: os 5 protótipos mais recentes, no HTML; item com a miniatura de 72×54, o título e a `description` em até 2 linhas. Sem protótipo publicado, a faixa não existe e `/ MAIS VOTADOS` ocupa a largura.
  - Título dos itens: 20 px abaixo de `sm` e 26 px de `sm` em diante; em Mais votados e Protótipos, 22 px entre `sm` e `lg` e 20 px de `lg` em diante, com a `description` em 14 px.
- **Link de cada faixa:** na linha de base do rótulo, à direita, em `accent`: `Todos os N posts →` (`/blog/`), `Todos os N protótipos →` (`/prototipos/`), com o número no HTML, e `Ver ranking →` (`/mais-votados/`), sem número. Com 1 item, `O único post →` e `O único protótipo →`. O nome acessível é o texto sem a seta.
- A newsletter (RF-24) fica depois das faixas, na largura da coluna da direita, com 4rem de respiro entre as duas.
- **Em inglês:** a home é `/en/`, com a mesma forma e os posts em inglês; os links das faixas levam a `/en/blog/`, `/en/prototypes/` e `/en/most-voted/`.

### RF-02 Listas por tipo e páginas de tag

- **Páginas:** `/blog/` (os dois tipos, h1 `Blog`), `/artigos/` e `/prototipos/` (h1 `Artigos` ou `Protótipos` com o ícone do tipo de 24 px em tinta; existem sempre, nos dois idiomas, e sem post do tipo mostram a lista vazia), `/mais-votados/` (h1 `Mais votados` com o ícone de fogo de 24 px) e `/tags/<tag>/` (h1 `Tag: <tag>`, uma página por tag de post publicado; tag inexistente é 404). Não há `/tags/`, `/tipos/`, barra de tipos nem paginação: as listas são inteiras. h1 das listas em 36 px abaixo de `sm` e 40 px de `sm` em diante (`Mais votados` cabe numa linha na lateral); o ícone, decorativo, fica acima do texto do h1, alinhado à esquerda dele. Entre o h1 e a contagem, em `/artigos/`, `/prototipos/` e `/mais-votados/`, uma linha que apresenta a página, em texto 16 px grafite: `Ideias explicadas do problema ao resultado.`, `Coisas construídas e funcionando, e onde quebram.` e `Por votos dos leitores. Empate vai para o mais recente.`; `/blog/` e as tags não têm.
- **Grade:** de `lg` em diante, como a home (15rem, 6rem de vão), com uma lateral sticky com o h1, a contagem e o filtro; abaixo de `lg`, os três em cima da lista.
- **Contagem:** mono 12 px, maiúsculas, lápis, `aria-live="polite"`: `5 artigos` e, filtrada, `2 de 5 artigos`; `protótipo(s)` em `/prototipos/`, `post(s)` em `/blog/` e `/mais-votados/`.
- **Filtro** (as quatro listas sem ser `/tags/`): `select` nativo, uma tag por vez, gravada em `?tag=`. Rótulo visível `Filtrar por`; seta do sistema; 44 px, mono 16 px (abaixo de 16 px, o Safari do iPhone dá zoom), fundo `surface`, borda `line`, cantos de 0,375rem. A primeira opção é `Todas as tags`; as outras, as tags daquela lista. Sai `disabled` no HTML, já com as opções, e o script o habilita sem mudar a altura. Em `/mais-votados/`, o HTML traz as tags de todos os posts; quando o ranking chega, saem as que não têm post votado e o select habilita; sem voto ou sem API, fica desabilitado.
- **Lista:** sob o rótulo `/ LISTAGEM` (h2), com o item completo e um filete `line` no fim. Sem post, acima do filete, o aviso `Nada publicado aqui ainda.` (`Nothing published here yet.` em inglês), em texto 16 px grafite. Sem JavaScript em `/mais-votados/`, só o aviso `O ranking precisa de JavaScript.`.
- **Ranking** (`/mais-votados/`): sob o rótulo `/ RANKING` (h2), sem a ordem (ela é dita na lateral). O script do ranking monta todos os posts com pelo menos 1 voto (RF-25), separados por `divide-line` e com um filete `line` no fim. O item tem três colunas, em toda largura, com as pontas no centro vertical:
  - a posição em display 600, tinta, 28 px abaixo de `sm` e 40 px de `sm` em diante, sem zero à esquerda. O empate divide a posição, e a seguinte pula (`1, 2, 2, 4`). Com o filtro, a posição é a da lista filtrada;
  - o título (o do item completo), a `description` em até 2 linhas e, abaixo, a data e o tempo de leitura em mono 12 px lápis, sem NOVO e sem miniatura;
  - os votos, alinhados à direita numa coluna de largura fixa: o triângulo, o número em display 600 tinta (24 px abaixo de `sm`, 36 px de `sm` em diante) e `VOTOS` (`VOTO` com 1) em mono 10 px lápis, sem cor de destaque (BRAND §4).
  - O hover e o foco são os do item das listas.
- **Ordenação** (as listas menos `/mais-votados/`): à direita do rótulo `/ LISTAGEM`, na linha de base dele, o rótulo `Ordenar por` (mono 12 px, tinta; abaixo de `sm`, só para leitor de tela) e um `select` nativo sem caixa, borda, fundo nem seta do sistema: valor em mono `accent`, 12 px de `sm` em diante e 16 px abaixo, uma seta fina em `accent` no CSS, sublinhado no hover e alvo de 44 px. Opções: `Mais recentes` (padrão, a ordem do HTML, sem parâmetro), `Mais antigos` (data crescente) e `Mais votados` (votos do GET `/api/votes`, 0 incluído, empate pela data mais recente; desabilitado até os votos chegarem e com a API falhando), gravadas em `?ordem=antigos|votados`. O filtro e a ordem mantêm o parâmetro um do outro; valor inválido sai da URL. Sem JavaScript, a ordem fica desabilitada e a lista vem por data.
- Sem JavaScript, a lista inteira e os links de tag funcionam.
- **Em inglês:** `/en/blog/`, `/en/articles/`, `/en/prototypes/`, `/en/most-voted/` e `/en/tags/<tag>/`, com as mesmas regras de existência e de forma. As tags são as mesmas nos dois idiomas, sem tradução (§6).

### RF-04 Página do post

- **Grade:** de `lg` em diante, uma lateral de 15rem à esquerda, com 4rem de vão até o texto; vazia na altura do cabeçalho, com o índice (RF-26) e o bloco de voto (RF-23) abaixo. Abaixo de `lg`, sem lateral.
- **Cabeçalho**, na coluna do texto e na largura da prosa (65ch), com 56 px de respiro em cima:
  - O h1 em display, `text-wrap: balance`: 36 px abaixo de `sm`, 44 px de `sm` em diante e 56 px de `lg` em diante, com entrelinha 1,02.
  - A linha fina (`description`) em grafite, 18 px e 20 px de `lg` em diante, até ~52 caracteres.
  - Numa linha: a foto do autor (28 px, redonda, contorno `line`, decorativa, com largura e altura no HTML, sem deslocar o cabeçalho ao carregar), `Pedro Knoll` em texto tinta e, em mono 14 px grafite, a data, o relógio e `N minutos` (`1 minuto`; "de leitura" só para leitor de tela e no `title`) e o tipo, `Artigo` ou `Protótipo`; os `·` são decorativos. Abaixo de `sm`, duas linhas: a foto e o nome; embaixo, a partir da borda da foto, a data, os minutos e o tipo, sem o `·` antes da data.
  - As tags em etiquetas com contorno `line`, mono 12 px tinta, cantos de 0,25rem, cada uma com link para `/tags/<tag>/`.
  - Um filete de 1 px em tinta fecha o cabeçalho, com 2,5rem até o texto; ele é a sentinela do bloco de voto (RF-23).
  - Sem fólio, nível, rótulo `/ ARTIGO`, tabela de chave e valor nem "Atualizado em": o `updatedDate` vai só para o JSON-LD (`dateModified`) e o `article:modified_time`. Sem JavaScript, o mesmo cabeçalho.
- **Data:** `21.out.2026`: dia com dois dígitos, mês de uma lista fixa em minúsculas sem ponto, ano com quatro dígitos, sempre em UTC (`formatPubDate`, sem `Intl`); o `datetime` fica em ISO. Em inglês, a mesma forma com os meses `jan`…`dec` (`21.oct.2026`).
- **Em inglês:** `/en/blog/<slug>/`, com o mesmo slug do pt-BR (§6), a mesma forma e o tipo `Article` ou `Prototype`. Os `id` do apêndice e das citações passam a `appendix-a`, `appendix-b`… e `citations`; o `cit-<chave>` não muda.
- **Texto:** 18 px, entrelinha 1,65, coluna de ~65 caracteres; h2 30 px em display e h3 22 px em texto 600.
- **Apêndice e citações**, quando o post tem `citations` ou `appendices`: logo depois do `article`, na coluna do texto, uma `section` com nome acessível `Apêndice` (landmark `region` dentro do `main`), sem fundo `sheet`.
  - Cada apêndice: um h2 (`id` `apendice-a`, `apendice-b`…) com nome acessível `Apêndice A · <título>`; o rótulo `/ APÊNDICE A` em mono 12 px grafite sobre o filete de tinta, o título em texto 600 de 20 px e os parágrafos em 15 px, entrelinha 1,6.
  - Citações: o h2 `Citações` (`id` `citacoes`) com o mesmo rótulo e um h3 `<Grupo> · <n>` por grupo com itens (mono 12 px grafite, sem filete), na ordem Modelos, Datasets, Papers, Textos, Cursos e Vídeos, cada um com um `ol` cujo `start` continua a numeração.
  - Cada citação (`id` `cit-<chave>`): o `[n]` decorativo em mono 12 px grafite numa coluna de 2,25rem alinhada à borda do texto; o título com link em `accent`, sublinhado, numa linha; e `<autores>, <ano>. <veículo>.` em grafite, 15 px (dois autores com " e "; três ou mais com vírgulas e " e " antes do último). Um tracejado de 1 px em `line` separa e fecha as citações. Sem link de volta, sem itálico.
  - No texto, o marcador opcional `[@chave]` vira `[n]`, com link para `#cit-<chave>` e nome acessível `Citação n`, sem JavaScript. O número segue a ordem dos grupos e, dentro do grupo, a do frontmatter.
  - Quebram o build: chave citada sem citação, citação dentro de link, chave repetida e `type` ausente ou fora da lista. Citação sem marcador é citação indireta e não quebra.

### RF-06 Bloco de código com Copiar

- Shiki no build, com os temas próprios `pk-claro` e `pk-escuro`, trocados pelo `data-theme`. Cores da sintaxe: palavra-chave prússia, string verdete, número latão, função sanguínea e comentário em itálico (BRAND §4).
- Moldura com fundo `sheet` e borda `line`. A barra de cima existe com ou sem JavaScript: com a meta `title=<arquivo>` depois da linguagem (```` ```py title=embeddings.py ````), mostra o nome em mono 12 px grafite, na caixa original; sem ela, só o botão.
- O botão `Copiar` vira `Copiado` por 1,5 s; o `aria-label` é `Copiar código` e vira `Código copiado` junto (WCAG 2.5.3). O script entra só em post com código (`hasCode`) e cria o botão; sem JavaScript, não há botão.

### RF-07 Matemática LaTeX

`remark-math` e `rehype-katex` no processador `unified()`, inline e em bloco, renderizados no build; o CSS do KaTeX só nas páginas de post, sem CDN.

### RF-08 Caderno marimo no molab

- O componente `Notebook`, no MDX, leva ao molab pelo caminho do arquivo no repositório e pela ref do build (`main` em produção, o commit do PR no preview): `/wasm` (no navegador) por padrão e, com `gpu`, a prévia estática, de onde o leitor com conta no molab roda no servidor com GPU. Regras na §7.
- Forma: uma faixa com filete `line` em cima e embaixo e fundo `sheet`, o texto à esquerda e o botão à direita (numa tela estreita, embaixo do texto). Sem `gpu`: `Este caderno roda no navegador. Mude os parâmetros e anote o que acontecer.` e o botão `Abrir no marimo`, fundo tinta e texto papel. Com `gpu`: `Este caderno roda num servidor com GPU. Para rodar, é preciso uma conta no molab; a GPU se escolhe no painel Compute.` e o botão `Abrir com GPU`, com borda tinta. Botões em mono 12,5 px, cantos retos, 44 px de altura, sublinhado no hover e no foco, fora da prosa.
- O build falha se o arquivo não existir. A página não carrega Pyodide nem o runtime do marimo (RNF-03).
- **Em inglês:** o caderno fica em pt-BR na v1; a faixa, em inglês, avisa que ele está em português, e o link do molab é o mesmo.

### RF-09 Figuras e visualizações

Sem `client:*`, a figura sai como SVG no HTML, sem JavaScript; com `client:visible`, vira explorável. Nos dois, o SVG está no HTML desde o build. Na página em inglês, o texto da figura está em inglês. Regras e forma na §8.

### RF-10 RSS e sitemap

- `/rss.xml` (pt-BR, `<language>pt-br</language>`) e `/en/rss.xml` (`<language>en</language>`), cada um com os posts do seu idioma, válidos no W3C Validator.
- `sitemap-index.xml` gerado com as páginas dos dois idiomas, e cada URL com par traz os alternativos (`xhtml:link`) pela opção `i18n` do `@astrojs/sitemap`. Essa opção só junta os caminhos iguais depois do prefixo; as páginas fixas de segmento traduzido (`/artigos/` e `/en/articles/`, `/comece-aqui/` e `/en/start-here/`…) ganham o par pelo `serialize`, quando as duas estão no build.

### RF-11 Rascunhos só no preview

Post com `draft: true` fica fora das páginas, do feed e do sitemap no build de produção (sem `SHOW_DRAFTS=true`), nos dois idiomas. O arquivo em inglês segue o `draft` do original e não tem `draft` próprio (§6).

### RF-12 SEO por página

- `<title>`: home `{site.title} · {autor}`; post `{título} · {site.title} · {autor}`; as outras `<página> · {site.title} · {autor}`, com `Blog`, `Artigos`, `Protótipos`, `Mais votados`, `Comece aqui`, `Tag: <tag>` e, na 404, `Página não encontrada`.
- Description, canonical, Open Graph e JSON-LD `BlogPosting` no post, com URLs absolutas a partir de `SITE_URL`, validado no Rich Results Test.
- Todo post tem `og:image`, com `og:image:alt`, largura e altura, e o mesmo URL no `image` do JSON-LD: a capa ou a imagem gerada (RF-16).
- Toda página tem `twitter:card`: `summary_large_image` com `og:image`, `summary` sem; com imagem, `twitter:image:alt` igual ao `og:image:alt`. Título, descrição e imagem do cartão vêm do `og:`, sem `twitter:` repetido.
- A 404 não tem canonical nem `og:url` e leva `noindex`, porque a Cloudflare serve `/404` com status 200; a `/en/404` também.
- **Idioma:** em inglês, os `<title>` com `Blog`, `Articles`, `Prototypes`, `Most voted`, `Start here`, `Tag: <tag>` e `Page not found`. Toda página com par tem um `link rel="alternate"` para cada idioma (`hreflang` `pt-BR` e `en`) e o `x-default` para o pt-BR; a canonical de cada uma aponta para ela mesma, e o `canonical` do frontmatter vale só para o pt-BR. Página sem par não tem `hreflang`. O `og:locale` é `pt_BR` ou `en_US`, com o outro em `og:locale:alternate` só na página com par, e o `inLanguage` do JSON-LD é o da página.

### RF-14 Comece aqui

- Página em `/comece-aqui/`, o primeiro link do header. O h1 `Comece aqui` (36 px abaixo de `sm` e 44 px de `sm` em diante, sem ícone), a prosa e as listas ocupam a largura do container do site (72rem), sem a lateral da home e sem o limite de 65ch da prosa. O texto mora em `src/pages/comece-aqui.astro`: editar a página é mudar só esse arquivo, com seções livres e listas pelo `ReadingList`.
- Item de post: o item curto, com data, `NOVO`, título (h3) e tempo, sem votos nem descrição. Post não publicado sai da lista sem quebrar o build; lista sem item some.
- Item externo: a mesma grade e o mesmo hover; no lugar da data, a fonte em mono 12 px lápis (sem fonte, o domínio sem `www.`); no lugar do tempo, `↗` decorativo em lápis. Nome acessível: o título mais "(site externo)". Abre na mesma aba. Link que não é `https:` quebra o build.
- Sem foto e sem link para o GitHub.
- **Em inglês:** `/en/start-here/`, com a mesma forma e o texto em `src/pages/en/start-here.astro`; o item de post leva ao post em inglês.

### RF-15 Busca estática

- O Pagefind (Component UI) indexa só o corpo dos posts, sem backend; o script carrega ao abrir a busca. O `script-src` do site inclui `'wasm-unsafe-eval'` (RNF-07).
- Um índice por idioma: o Pagefind separa as páginas pelo `<html lang>`, sem `force_language`, e carrega o índice do idioma da página. A busca numa página em inglês só acha posts em inglês, com o diálogo em inglês.
- O botão fica no header: a lupa de 12 px, alvo de 44 px, nome acessível `Buscar ⌘K` (`Buscar Ctrl K` no Windows e no Linux). Abre o diálogo pelo clique ou por Cmd/Ctrl+K, em todas as páginas. Sem JavaScript, o lugar fica reservado e invisível.
- Forma do diálogo do Pagefind, sem modal paralelo: campo `type="search"` de 44 px, mono 16 px, borda `line`, cantos de 0,375rem, fundo `surface`, placeholder `Buscar` em grafite. Cada resultado traz título (600) e trecho em texto 16 px grafite, sem data; o termo fica em 600, sublinhado, sem fundo; cartão com borda `line`, fundo transparente e cantos de 0,375rem.

### RF-16 Imagem OG gerada

- Com capa, a capa é a imagem, e `/blog/<slug>/og.png` não existe. Sem capa, o build grava `/blog/<slug>/og.png`, PNG 1200×630, com o título como `og:image:alt`.
- Forma: fundo papel com a grade milimetrada e margem de 72 px. No alto, o tipo (ícone e `ARTIGO` ou `PROTÓTIPO`) em mono 22 px tinta sobre um filete de 2 px em tinta. O título em display 72 px, até 3 linhas, quebradas entre palavras, com reticências no fim da 3ª se passar. No pé, um filete `line`, a assinatura à esquerda e `pedroknoll.com` à direita, em mono 22 px grafite. Só as faces da marca, sem itálico; sem fólio, tema e nível.
- O gerador é o `sharp`, com as TTF da display e da mono pela Fonts API, em entradas só da OG. Se a display não carregar, o build falha.
- **Em inglês:** `/en/blog/<slug>/og.png`, com `ARTICLE` ou `PROTOTYPE` e o título em inglês. Com capa, a imagem é a mesma, e o `og:image:alt` é o `coverAlt` em inglês.

### RF-17 Tema claro e escuro

- Um controle segmentado no header, à direita, com o nome acessível `Tema`: dois botões de 36 × 32 px com ícone de 12 px, o sol (`Claro`) e a lua (`Escuro`) como `aria-label`. Borda `line`, filete `line` entre os dois, cantos de 0,375rem. O ativo tem fundo tinta, ícone papel e `aria-pressed="true"`; o outro, ícone grafite.
- A escolha fica no `localStorage` (`pk-theme`) e vira `data-theme` na raiz, aplicada por um script inline no `<head>` antes da primeira pintura, sem flash. Sem escolha, vale o `prefers-color-scheme`. Sem JavaScript, o CSS segue o sistema e o controle fica invisível.

### RF-18 Posts relacionados

Até 2 posts com tags em comum, nunca o próprio, pelo número de tags em comum e, no empate, pela data mais recente, com o item curto só com a data e o título (sem o `NOVO`, o tempo e os votos) sob o rótulo `/ POSTS RELACIONADOS`, na coluna do texto. Sem post com tag em comum, a seção não aparece.

### RF-19 Comentários pelo Giscus

- Em todo post, a seção `/ COMENTÁRIOS`, na coluna do texto, depois dos relacionados. A 1,5rem do rótulo, o iframe de `https://giscus.app/pt/widget`, de largura inteira, sem borda, com 12rem de altura reservada até o widget mandar a dele (`resizeHeight`, aceito só da origem `https://giscus.app`).
- O script do próprio site cria o iframe, sem o `client.js` do giscus, quando a seção chega a 600 px da tela (`IntersectionObserver`); antes disso, nada vai para giscus.app. O script conta no `check:js` (~1,6 KB gzip).
- A discussão fica no repositório do blog, na categoria `Comentários` (Announcement), pelo mapeamento `specific` com o slug como termo e `strict`; o preview e os dois idiomas caem na mesma discussão. Sem as reações do post, com a caixa de texto antes dos comentários.
- Nas páginas em inglês, o iframe vem de `https://giscus.app/en/widget`; a CSP não muda.
- Tema `noborder_light` ou `noborder_dark`, pelo `data-theme`, trocado por `setConfig` quando o leitor troca o tema. As cores são as do giscus, não as da marca.
- O login é do leitor, por OAuth do GitHub no giscus: a sessão volta na URL como `?giscus=`, o script a grava no `localStorage` (`giscus-session`) e a tira da URL; o `signOut` e os erros de credencial a apagam. Com o foco dentro do iframe, o contorno da marca vem do `data-focused`.
- O `giscus.json` da raiz limita as origens que embutem as discussões. Sem JavaScript, `Os comentários precisam de JavaScript. Você também pode comentar no GitHub Discussions.`, em texto 16 px grafite, com o link da categoria.

### RF-22 Avisos (`Callout`)

`Callout` com `variant`, importado no `.mdx`, todo em tinta:

| `variant` | Rótulo (mono, maiúsculas) | Forma |
| --- | --- | --- |
| `note` | `// NOTA DE BANCADA` | Borda de 1 px tracejada em lápis |
| `caution` | `[!] CUIDADO`, com o `!` num quadrado de 17 px e borda de 2 px | Borda de 2 px em tinta, fundo `sheet` |
| `result` | `= RESULTADO` | Filete de 2 px em cima e embaixo; o valor medido (prop `value`) em mono 19 px |

Bordas em pixel inteiro: o Chrome arredonda 1,5 px.

### RF-23 Voto e compartilhar no post

- **Forma:** um fio em `line` em cima e fundo `surface`, sem rótulo. Na primeira linha, o botão de voto (RF-25). 1,25rem abaixo, `Compartilhar` em mono 12 px grafite e, numa linha, `X.com`, `LinkedIn`, `E-mail` e `Copiar link`, em texto 14 px tinta, `accent` no hover e no foco, com 0,75rem entre eles. Abaixo de `sm`, um por linha, cada um depois de um `└` decorativo em mono lápis, fora do nome acessível. Sem "copiar markdown".
- **Links:** X.com, LinkedIn e e-mail (`mailto:`) levam o título e a URL do post (o LinkedIn só a URL e lê o Open Graph), sem script de terceiro. `Copiar link` é um botão criado pelo script do site, que vira `Copiado` por 1,5 s, com `aria-label` `Link copiado`.
- **De `lg` em diante:** o último elemento da lateral, abaixo do índice, sticky na borda de baixo da tela, com 3rem entre o último link e a borda e o fundo indo até ela. Com JavaScript, começa escondido e aparece (opacidade e um deslize de 8 px de baixo para cima em 0,25 s, só `opacity` e `transform`) quando o filete do cabeçalho sai da tela ou quando o fim do texto entra nela; some do mesmo jeito quando o leitor volta ao topo. Um `IntersectionObserver` decide, sem ouvir o scroll. Escondido, não recebe foco nem clique. Com `prefers-reduced-motion`, sem animação.
- **No fim do texto**, o bloco para no fim da coluna e sobe com a página; o índice fica preso até 40 px acima desse ponto, e os dois sobem juntos, sem se sobrepor, só pelo layout em CSS (grid, flex e sticky). Em tela baixa, o fundo do bloco cobre a ponta do índice.
- **Abaixo de `lg`:** no fim da coluna do texto, 2,5rem abaixo dela e antes do apêndice, sem sticky e sem animação.
- **Sem JavaScript:** parado, com o aviso do voto e os três links; de `lg` em diante, logo abaixo do índice, os dois presos juntos no topo.
- **Ordem no fim do post**, na coluna do texto: o bloco (abaixo de `lg`), o apêndice, a newsletter, os relacionados, os comentários e o footer.
- O script conta no `check:js` (RNF-02).

### RF-24 Newsletter

- **Envio:** formulário HTML do próprio site para `https://app.kit.com/forms/<id>/subscriptions`, sem o script do Kit, com um único campo, `email_address`, no fim do post e na home. Com JavaScript, o script do site envia em segundo plano (`fetch`, `Accept: application/json`, `credentials: "omit"`, botão desabilitado durante o envio); com resposta 200 JSON e `status: "success"`, mostra a mensagem do site, clonada de um `<template>` do HTML (nada da resposta do Kit entra no DOM). Em qualquer outro caso, e sem JavaScript, segue o envio normal, para a página do Kit.
- **Lugar:** no post, depois do texto e do apêndice e antes dos relacionados; na home, depois das faixas. Não entra na saudação.
- **Card:** a paleta do tema oposto (`.palette-inverse`: os neutros do outro tema, o `accent` da página), cantos de 0,75rem e 1,5rem de respiro (1,25rem no celular). Dentro: o rótulo `/ NEWSLETTER` em mono 12 px `muted`, sem filete; o título `Toda segunda, 1-1-1.` em display 20 px; a lista `> 1 conceito de IA, sem enrolação.`, `> 1 experimento prático para tirar do papel.` e `> 1 achado da semana para ampliar o repertório.`, recuada 1rem, texto 14 px, entrelinha 1,5, com o `>` decorativo em `muted` e o `1` em display; o campo e o botão.
- **Layout pela largura do card** (container query): de 48rem em diante, duas colunas, o texto à esquerda e o formulário numa coluna de 20rem à direita, no centro vertical; abaixo de 48rem, o formulário numa linha abaixo da lista; abaixo de 28rem, o campo e o botão empilhados, o botão na largura do card.
- **Campo:** nome acessível `E-mail`, placeholder `Seu melhor e-mail` em `muted`, 44 px, texto 14 px de `sm` em diante e 16 px abaixo, fundo `sheet`, borda `line`, cantos de 0,375rem. **Botão** `Assinar grátis`: 44 px, fundo `ink`, texto `surface`, display 14 px. O foco segue os Elementos comuns, sobre um halo de 6 px em `ink` do card.
- **Sucesso**, com JavaScript: a mensagem ocupa o card inteiro, que deixa a paleta invertida e fica com borda de 1 px em `success` e fundo `success` a 12% sobre o `surface`. Um círculo de 48 px em `success` com o envelope (`icone-email.svg`, 24 px, `surface`, decorativo); ao lado, `/ NEWSLETTER` em `success` e o h2 `Quase lá, falta pouco!` em display 24 px. Abaixo, em texto 16 px, até 28rem: `Acabamos de enviar um e-mail de confirmação para você.`; a lista numerada `Abra a sua caixa de entrada.`, `Clique em Confirmar inscrição.` e `Aproveite a surpresa que deixamos por lá! 🎁` (números e `Confirmar inscrição` em display; o 🎁 é decorativo); e `(Não achou? Dê uma olhada no spam ou na aba Promoções).` em 14 px `muted`. A mensagem recebe o foco, sem contorno, e o card ganha o nome do título. O card guarda a altura desde o clique: a troca não desloca a página.
- **Inscrição confirmada:** depois do double opt-in, o Kit leva a `/inscricao-confirmada/`: estática, sem JavaScript, com `noindex`, fora do sitemap e do RSS. O h1 `Inscrição confirmada.`, um parágrafo em 18 px grafite e os links `Comece aqui` e `Artigos` numa lista; o texto mora em `src/pages/inscricao-confirmada.astro`.
- **Em inglês:** um formulário do Kit por idioma, cada um com a sua lista, a confirmação e a newsletter no idioma dele; os dois ids ficam em `src/site.config.ts`, e a página em inglês posta no formulário em inglês. O formulário em inglês leva a `/en/subscription-confirmed/`, com as regras da `/inscricao-confirmada/`, os links para `/en/start-here/` e `/en/articles/` e o texto em `src/pages/en/subscription-confirmed.astro`.

### RF-25 Votos anônimos

- **Botão:** pílula de 36 px, borda `line`, fundo `surface`, cantos de 0,5rem: o triângulo (`icone-voto.svg`), `Votar` em texto 600 e a contagem em mono, em tinta (`▲ Votar 12`). A contagem ocupa 3 caracteres e troca de `–` para o número sem mudar de lugar (CLS < 3 px, Playwright com `page.route`). Depois do clique, `Votado 12`, desabilitado, sem desfazer. Para o leitor de tela, `voto` com 1 e `votos` nos outros casos. Sem a API, a contagem fica `–`; um POST que falha volta a `Votar` sem gravar o `localStorage`. Sem JavaScript, `O voto precisa de JavaScript.`, na mesma altura.
- **Unicidade:** uma linha por par (hash do IP, slug), sem cookie; o hash do IPv6 é o do prefixo /64, o do IPv4, o do endereço (RNF-11). O `localStorage` só muda o botão: limpar o storage não soma de novo, e dois leitores no mesmo NAT dividem um voto por post.
- **Escrita:** em `pedroknoll.com`, com `Origin: https://pedroknoll.com` e `Content-Type: application/json`, e no Worker de preview, com a Origin `https://` do próprio host do `workers.dev`, num D1 só dele. No `blog.p-giacometo.workers.dev`, a API só lê. Slug fora do catálogo dos posts publicados não é gravado. POST sem `Content-Length` ou com corpo acima de 1 KB responde 400 sem ler o corpo.
- **Teto:** 20 votos novos por rede por dia UTC; a rede é o IPv4 inteiro ou o prefixo /48 do IPv6, somados os /64 dele. Cada voto escreve 3 linhas (o voto, o índice da rede e o total do post).
- **Ranking:** só lista post com pelo menos 1 voto, com empate pela data mais recente; a home mostra o top 10 e `/mais-votados/` a lista inteira. Nas duas, o empate divide a posição, e a seguinte pula (RF-01, RF-02); na home, a posição conta só os 10 mostrados.
- **Idiomas:** o voto é do post, e não do idioma: votar em `/en/blog/<slug>/` soma no mesmo total de `/blog/<slug>/`, pelo slug, sem mudar o D1 nem o Worker. O ranking em inglês mostra os títulos em inglês.

### RF-26 Índice do post

- De `lg` em diante, na lateral, um `nav` com nome acessível `Neste artigo`; abaixo de `lg`, e em post com menos de 2 h2, não existe.
- **Topo:** o rótulo `/ NESTE ARTIGO` em mono 12 px tinta e, à direita, a porcentagem lida (`aria-hidden`). O filete embaixo é a barra de progresso: 2 px em `line`, preenchida em tinta.
- **Itens:** um por h2, `01`, `02`… em mono 12 px grafite e o título em texto 15 px tinta, com link para a âncora, separados por divisórias `line`. A seção atual tem fundo `sheet`, título em 600 e `aria-current="location"`; uma cópia invisível em 600 reserva a altura. A seção atual é a do último h2 que passou de 15% da altura da tela, e a última no fim do texto.
- **Fim:** o relógio e `N minutos de leitura`, mono 12 px grafite.
- **Posição:** o topo na altura do começo do texto, logo abaixo do filete do cabeçalho, sticky a 3rem do topo da tela; tudo pelo layout em CSS (grid e sticky), sem JavaScript que meça ou desloque a página (RNF-01). Sem animação de layout e sem rolagem suave com `prefers-reduced-motion`.
- Sem JavaScript, os links funcionam, sem progresso nem seção ativa. O script conta no `check:js` (RNF-02).

## 4. Requisitos não-funcionais

Cada RNF tem uma verificação no CI; o que não dá para medir automaticamente vira item de revisão.

| ID | Área | Requisito |
| --- | --- | --- |
| RNF-01 | Performance | LCP < 2,0 s, CLS < 0,05 e as quatro categorias do Lighthouse ≥ 95 |
| RNF-02 | Performance | JS inicial ≤ 50 KB gzip por página; cada island ≤ 40 KB gzip |
| RNF-03 | Performance | Nenhuma página carrega Pyodide nem o runtime do marimo |
| RNF-04 | Acessibilidade | WCAG 2.2 AA |
| RNF-05 | SEO | HTML semântico, um `h1` por página, URLs estáveis `/blog/[slug]` e `/en/blog/[slug]` |
| RNF-06 | Segurança | Headers de segurança e CSP fechada |
| RNF-07 | Segurança | `'wasm-unsafe-eval'` em toda rota; no máximo 100 regras no `_headers` |
| RNF-08 | Build | Build completo < 5 min com 200 posts nos dois idiomas |
| RNF-09 | Confiabilidade | Conteúdo inválido quebra o build |
| RNF-10 | Custo | US$ 0/mês no plano free |
| RNF-11 | Privacidade | Sem cookie e sem IP cru |
| RNF-12 | Manutenibilidade | TypeScript strict, ESLint, Prettier e Ruff |
| RNF-13 | Performance | INP p75 ≤ 200 ms em campo |
| RNF-14 | Manutenibilidade | Publicar um post não muda arquivo fora da pasta dele |

### RNF-01 Performance de carregamento

- **Requisito:** LCP < 2,0 s e CLS < 0,05 em 4G simulado, e Performance, Accessibility, Best Practices e SEO ≥ 95, na home e em cada post, nos dois idiomas.
- **Verificação:** Lighthouse CI (asserções `error`) contra o `dist/` servido localmente (`staticDistDir`), perfil mobile com "Slow 4G" simulado (150 ms de RTT, 1,6 Mbps, CPU 4×), mediana de 5 execuções. O `lighthouserc.cjs` monta a lista de URLs a partir do `dist/`, sem URL escrita à mão, com as páginas em inglês (`/en/`). O que se mede depende do diff (§10, Pipeline): num PR só com posts, a home e esses posts; nos outros, a home, uma amostra dos posts publicados e, num job à parte, cada fixture do build de teste. A amostra sai do HTML do `dist/`, sem lista à mão: o post com mais fórmulas, o com mais figuras, o com mais links para o caderno e o de maior HTML, sem repetir post; no empate, o slug em ordem alfabética. Todos os posts publicados passam pelo Lighthouse num workflow semanal (`lighthouse-all.yml`), fora do PR e do deploy.

### RNF-02 JavaScript por página

- **Requisito:** JS inicial ≤ 50 KB gzip por página sem island; cada island ≤ 40 KB gzip. Os scripts do site contam no JS inicial e só chamam `/api/*` da mesma origem, com uma exceção: o envio da newsletter ao Kit (RF-24).
- **Verificação:** `pnpm check:js` soma, por página de `dist/`, o JS que o HTML referencia (`<script src>`, script inline executável, `modulepreload` e os imports estáticos transitivos; `import()` dinâmico não conta), com teto de 50.000 bytes gzip. Cada `astro-island` conta à parte (o componente, o renderer e o `before-hydration`, com os imports estáticos), até 40.000 bytes. JS externo ou referência inexistente reprova. O beacon do Web Analytics, injetado na borda, fica fora.

### RNF-03 Sem runtime do caderno

- **Requisito:** nenhuma página requisita Pyodide nem o runtime do marimo; o caderno abre no molab.
- **Verificação:** os cenários "Caderno no molab" da §11.

### RNF-04 Acessibilidade

- **Requisito:** WCAG 2.2 AA. Figuras com `role="img"`, `aria-label` e tabela de dados. Animações respeitam `prefers-reduced-motion`. Lápis não é texto menor que 24 px sobre folha clara (BRAND §4).
- **Verificação:** axe-core no Playwright, zero violações serious ou critical em cada página do build de teste (home, posts, uma tag, `/comece-aqui/` e `/blog/`), nos dois idiomas, no tema claro e no escuro; E2E com `prefers-reduced-motion: reduce`.

### RNF-05 SEO

- **Requisito:** HTML semântico, um `h1` por página, URLs estáveis `/blog/[slug]` e `/en/blog/[slug]`, com o mesmo slug.
- **Verificação:** testes de build e Lighthouse SEO ≥ 95.

### RNF-06 Headers de segurança

- **Requisito:** CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy` e `Permissions-Policy` em toda página (§10). Na CSP, além de `'self'`, só: `'wasm-unsafe-eval'` e os hashes do build e `https://static.cloudflareinsights.com` no `script-src`; `https://giscus.app` no `frame-src` (RF-19); `https://app.kit.com` no `form-action` e no `connect-src` (RF-24). A resposta de `/api/*` não passa pelo `_headers`: o Worker repete o HSTS, o nosniff, a Referrer-Policy e a Permissions-Policy e acrescenta `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `X-Robots-Tag: noindex` e `Cache-Control: no-store`.
- **Verificação:** teste de artefato sobre o `dist/_headers`; os headers da API comparados ao `buildHeaders()` no Vitest e lidos do `wrangler dev` no Playwright da API; securityheaders.com em produção.

### RNF-07 WebAssembly e limite de regras

- **Requisito:** o `script-src` de toda rota inclui `'wasm-unsafe-eval'`, porque a busca roda no cliente. O site não admite as origens do Pyodide. O `dist/_headers` tem no máximo 100 regras.
- **Verificação:** teste de artefato por rota; o build falha acima de 100 regras.

### RNF-08 Tempo de build

- **Requisito:** build completo < 5 min com 200 posts, cada um nos dois idiomas.
- **Verificação:** medido no CI.

### RNF-09 Conteúdo inválido quebra o build

- **Requisito:** o build falha com frontmatter inválido, link interno quebrado, caderno reprovado no `marimo check`, dado pré-calculado fora do `data.lock` ou tradução inválida: tradução sem original, com extensão diferente da do original ou com `sourceHash` ausente ou mal formado, e post com `draft: false` sem tradução (§6). A tradução desatualizada só avisa.
- **Verificação:** Zod e o par montado no build, `astro check`, verificador de links, `marimo check` e `pnpm check:data`; a tradução desatualizada, pelo `pnpm check:translations` (§10).

### RNF-10 Custo zero

- **Requisito:** US$ 0/mês no plano free. Os assets não são cobrados; com `run_worker_first` só em `/api/*`, só essas rotas contam nos 100.000 pedidos por dia do Worker, e acima disso recebem 429 enquanto as páginas seguem nos assets. O D1 free dá 5 milhões de linhas lidas e 100.000 escritas por dia e 5 GB; o GET lê uma linha por post (o total em `vote_totals`). Sem `cache.enabled`, que passaria a cobrar os assets.
- **Verificação:** revisão mensal no painel da Cloudflare.

### RNF-11 Privacidade

- **Requisito:** analytics sem cookie (o Web Analytics automático, injetado na borda). O voto não grava IP cru nem cookie: grava o HMAC-SHA-256, em hex, com o secret `VOTE_IP_SALT` como chave, do IPv4 inteiro ou do prefixo /64 do IPv6 (os 4 primeiros grupos, em hex sem zeros à esquerda), e o hash da rede (IPv4 inteiro ou /48), só para o teto diário. O preview tem o próprio `VOTE_IP_SALT` e o próprio D1. O hash fica sem prazo e o sal não se troca: apagar a linha ou trocar o sal deixaria o mesmo IP votar de novo.
- **Verificação:** o Vitest confere que a linha gravada é o hash e que o IP não aparece nela.

### RNF-12 Qualidade de código

- **Requisito:** TypeScript strict, ESLint e Prettier no JS, Ruff no Python.
- **Verificação:** os gates do job `lint`.

### RNF-13 Responsividade em campo

- **Requisito:** INP p75 ≤ 200 ms.
- **Verificação:** Cloudflare Web Analytics (LCP, INP e CLS de campo). O Lighthouse não mede INP.

### RNF-14 Post autocontido

- **Requisito:** publicar um post não exige mudar arquivo fora da pasta dele em `src/content/posts/`: nem `src/`, nem `tests/`, nem configuração. A tradução mora na mesma pasta, e traduzir é trilha Post.
- **Verificação:** testes de funcionalidade só nas fixtures; axe, links, JS por página e figuras (`pnpm check:svg`) em todo post publicado a cada PR, e Lighthouse em todo post publicado no passe semanal (no PR, o post tocado ou a amostra do RNF-01), nos dois idiomas, com a lista gerada do `dist/`; dados pelo script da pasta do post; um post feito pelas skills de post, a de tradução incluída, passa no CI sem outra mudança.

## 5. Arquitetura e decisões de stack

Build estático: o Astro gera o HTML, a Cloudflare serve os arquivos e, só em `/api/*`, um Worker com D1. O caderno roda no molab, fora do blog.

```mermaid
flowchart LR
  subgraph repo["Repositório"]
    mdx["posts: index.mdx<br/>e index.en.mdx"]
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

### ADRs

| ADR | Decisão | Descartadas | Motivo |
| --- | --- | --- | --- |
| ADR-01 | **Astro 7**, `output: 'static'`, content collections com loader `glob` e Zod 4 (`astro/zod`); Markdown e MDX pelo processador `unified()` | Next.js, Hugo, Docusaurus; Astro 6; o processador Sätteri | Islands nativos, zero JS por padrão, MDX de primeira classe. A doc do Astro 6 está congelada. O `unified()` roda `remark-math`, `rehype-katex` e os plugins do projeto sem portá-los |
| ADR-02 | **marimo no molab:** o componente `Notebook` leva ao caderno no molab, aberto do arquivo no GitHub (`/wasm` ou, com `gpu`, a prévia estática); o blog não exporta nem hospeda caderno | Jupyter com nbconvert; Thebe/Binder; mdx-marimo no texto; iframe; `marimo export html-wasm` em `/notebooks/`; islands | O caderno é complemento do post. O molab é gratuito, roda no navegador ou com GPU e lê o GitHub. O blog não gera, hospeda nem protege página de caderno, e o post fica sem Pyodide. Custo: um serviço de terceiros, com a versão do marimo dele; se falhar, o export próprio volta mudando só o link do componente |
| ADR-03 | **Svelte 5** nos islands, dono do DOM; geometria em funções puras de `src/lib/viz/`; módulos **D3 v7** avulsos só quando um gráfico pedir escala ou layout, e só para cálculo | React com D3; Observable Plot | Bundles pequenos; D3 no DOM brigaria com a reatividade. Componente Svelte sem `client:*` renderiza no build, sem JS |
| ADR-04 | **Cloudflare Workers com Static Assets** e um Worker só em `/api/*` (`run_worker_first`), com o D1 `blog-votes`, sem `cache.enabled`. O preview dos PRs é outro Worker, `blog-preview`, com D1 e sal próprios | Cloudflare Pages, Vercel, Netlify; Workers Caching | Recomendação do Astro para projeto novo; os assets são grátis e só `/api/*` conta no limite de pedidos. Com o preview à parte, o token do job `preview` só alcança ele |
| ADR-05 | Sem SSR: a API de votos é um Worker comum (`worker/index.ts`) | `@astrojs/cloudflare` | O site segue estático; o adapter mudaria a CSP, o `dist/` e o custo de lugar |
| ADR-06 | **Pagefind** para a busca | Algolia, Orama | Indexa o `dist/` no pós-build e roda no cliente, sem custo |
| ADR-07 | **Tailwind CSS v4** com o plugin `typography` | CSS Modules, UnoCSS | Tipografia de artigo pronta |
| ADR-08 | **i18n do Astro:** `pt-br` na raiz (`defaultLocale`, `routing.prefixDefaultLocale: false`) e `en` sob `/en/`. A tradução de cada post fica na pasta dele (`index.en.md(x)`), feita por uma skill do projeto e revisada pelo autor; o texto da interface, num dicionário por idioma, sem biblioteca | Traduzir só a interface; cada post num idioma só; o blog só em inglês; `/pt/` também com prefixo; subdomínio ou domínio por idioma; uma pasta de posts por idioma; tradução automática no build ou no navegador; Paraglide ou i18next; redirecionar pelo idioma do navegador | Alcance global desde o lançamento, com o pt-BR como idioma principal e as URLs de hoje intactas. A tradução na pasta do post mantém a trilha Post (RNF-14). O roteamento nativo dá o `Astro.currentLocale` e o `getRelativeLocaleUrl` sem dependência nova; o Astro não traduz segmentos de rota, e o mapa `/artigos/` ↔ `/en/articles/` é nosso. Custo: cada página existe duas vezes no build, no Lighthouse e nos testes |

### Riscos técnicos

- **Pacote sem wheel WebAssembly** não roda no `/wasm`. Mitigação: o caderno vai com `gpu`, que pede ao leitor uma conta no molab.
- **Astro 7 é estrito com HTML:** recusa tag não fechada e aninhamento inválido, e o `compressHTML: 'jsx'` tira o espaço entre elementos inline. Mitigação: `astro check` no CI e revisão do preview.
- **Dependência do molab.** Mitigação: o caderno fica no repositório, e o export próprio volta em tarefa nova. O comportamento medido está no spike, no [PR #78](https://github.com/Pedroknoll/blog_pedro-knoll/pull/78).

## 6. Modelo de conteúdo

Duas collections com o mesmo `id`, em `src/content.config.ts`, validadas por Zod no build: `posts`, o original em pt-BR, e `translations`, o inglês. Frontmatter inválido quebra o build (RNF-09). O autor é único e fica em `src/site.config.ts`, com o título, a `SITE_URL` e as URLs do GitHub e do LinkedIn; as tags vêm dos posts.

### Convenção de pastas

Cada post é uma pasta, e o slug é o nome dela, o mesmo nos dois idiomas.

```text
src/content/posts/2026-10-intro-a-embeddings/
├── index.mdx
├── index.en.mdx   # a tradução, com a extensão do original
├── cover.png
├── figs/          # uma figura por arquivo (§8)
├── data/          # build.py, as saídas e o data.lock; raw/ com as entradas
└── notebooks/
    └── treino.py  # caderno, aberto no molab pelo componente Notebook
```

### Exemplo de frontmatter

```yaml
---
title: "Embeddings na prática: similaridade de cosseno"
description: "Como calcular e visualizar similaridade entre frases."
pubDate: 2026-10-20
kind: article
tags: [nlp, embeddings]
cover: ./cover.png
coverAlt: "Pontos coloridos agrupados num plano 2D"
---
```

E o `index.en.mdx` da mesma pasta:

```yaml
---
title: "Embeddings in practice: cosine similarity"
description: "How to compute and visualize similarity between sentences."
coverAlt: "Colored points clustered on a 2D plane"
sourceHash: "<SHA-256, em hex, dos bytes do index.mdx de que saiu>"
---
```

### Regras derivadas

- **Acesso:** as páginas leem os posts só por `getPublishedPosts()`, que recebe o idioma, tira os `draft` quando `SHOW_DRAFTS` não é `true` e ordena por `pubDate` decrescente, com empate pelo `id`. Em inglês, devolve o original com os campos e o corpo da tradução, pelo slug.
- **Slug:** o `id` do loader, o nome da pasta; o caminho tem dois segmentos (`pasta/index.md`, `pasta/index.mdx` ou, na tradução, `pasta/index.en.md` e `pasta/index.en.mdx`) e a pasta casa com `^[a-z0-9-]+$`, senão o build falha.
- **Tradução:** o arquivo em inglês tem só o que se traduz: `title`, `description`, `coverAlt` (obrigatório quando o original tem `cover`), `appendices` traduzidos e `citations` copiadas do original sem tradução, porque o título de uma obra não se traduz; mais o `sourceHash`, o SHA-256 em hex dos bytes do original de que saiu. `pubDate`, `updatedDate`, `kind`, `tags`, `cover`, `draft` e `canonical` vêm do original, e um deles no arquivo em inglês quebra o build (`z.strictObject`). Também quebram o build: tradução sem original, extensão diferente da do original, `sourceHash` ausente ou fora de 64 caracteres hex e post com `draft: false` sem tradução. Com o `sourceHash` diferente do hash do original, a tradução está desatualizada: o `pnpm check:translations` avisa sem reprovar (§10), e a skill de tradução grava o hash novo ao atualizá-la. Nenhuma página recalcula slug. Links internos levam barra final (`/blog/<slug>/`): sem ela, a Cloudflare responde 307.
- **Tipo:** `kind` é `article` ou `prototype`; os rótulos (`Artigo`, `Protótipo`) e os slugs (`artigos`, `prototipos`) ficam em `src/lib/kind.ts`, e não no frontmatter.
- **Tags:** `^[a-z0-9-]+$`, até 6 por post, sem normalização; fora disso, o build falha. São as mesmas nos dois idiomas, sem tradução. Aparecem como links só na página do post.
- **Caderno:** não tem campo no frontmatter; o componente `Notebook` aponta o arquivo no MDX (§7).
- **Citações e apêndices:** `citations` e `appendices` no frontmatter, fora do tempo de leitura. `citations` lista tudo o que o post cita; o `type` é `model`, `dataset`, `paper`, `article`, `course` ou `video` (grupos `Modelos`, `Datasets`, `Papers`, `Textos`, `Cursos`, `Vídeos`; `article` vira `Textos` para não colidir com o tipo de post). Duas citações seguidas no texto se escrevem `[@a] [@b]`. A forma e as falhas estão na RF-04.
- **Tempo de leitura:** um plugin remark grava `minutesRead` = `max(1, ceil(palavras / 200))`. Conta o texto (`text` e `inlineCode`) inclusive em títulos, listas, links, citações e componentes; não conta código em bloco, fórmula, HTML cru, frontmatter, `import`/`export`, expressões e atributos do MDX nem `alt`. Palavra é um trecho entre espaços com pelo menos uma letra ou um dígito.
- **Código no post:** outro plugin grava `hasCode`, verdadeiro com um bloco de código, com ou sem linguagem, inclusive em citação e lista; não conta código inline nem bloco `math`.
- **Páginas de lista:** `/tags/<tag>/` (e `/en/tags/<tag>/`) lista os posts com a tag na ordem de `getPublishedPosts()`. `/page/<n>/` responde 404, sem `_redirects`, e fica fora do sitemap.

## 7. Cadernos marimo

O caderno é um arquivo marimo (`.py`) na pasta `notebooks/` do post, com as dependências no bloco PEP 723 dele, e abre no molab. O blog não exporta, não hospeda e não executa caderno (RNF-03).

### Processador Markdown e MDX

O `astro.config.mjs` passa Markdown e MDX pelo mesmo `unified()`, com os mesmos plugins na mesma ordem. O Shiki fica em `markdown.shikiConfig`, que o MDX herda, com os temas próprios importados do JSON: os embutidos ficam abaixo de 4,5:1 sobre `sheet`. O CSS do KaTeX entra só no `PostLayout`, do pacote, sem CDN. A configuração está em `.claude/rules/markdown.md`.

### Caderno no molab

1. O autor chama `<Notebook src="./notebooks/<nome>.py" />` no MDX, onde quiser, uma ou mais vezes; um post com caderno é `.mdx`. Com `gpu`, o link leva à prévia estática do molab, de onde o leitor com conta escolhe a GPU no painel Compute.
2. O link é `https://molab.marimo.io/github/Pedroknoll/blog_pedro-knoll/blob/<ref>/src/content/posts/<slug>/notebooks/<nome>.py`, com `/wasm` no fim sem `gpu`. A `<ref>` vem de `NOTEBOOK_REF`: `main` sem a variável e, no preview, o commit do PR, porque o molab não abre branch com `/` (`post/<slug>`). O build falha com `src` fora de `./notebooks/<nome>.py` (nome em `a-z`, `0-9`, `_` e `-`), com arquivo que não existe, com o componente importado com outro nome e com ref que tem `/`. O molab não guarda cópia: o link de um branch apagado quebra.
3. Os dados do caderno ficam na pasta dele e se leem com `mo.notebook_dir()` ou pelo caminho relativo; `mo.notebook_location()` não lê no `/wasm`.
4. O molab não aplica o `css_file` do caderno: a marca entra pelo cabeçalho da primeira célula, com a assinatura e o título, sem fólio. Parâmetros como controles do marimo (`mo.ui.slider` etc.), e não constantes soltas.
5. As saídas só aparecem na prévia estática com a sessão (`__marimo__/session/`) commitada, o que é opcional. A sessão é gerada pelo marimo e fica fora do Prettier e da detecção do Tailwind. Como gerá-la está no `src/components/marimo/CLAUDE.md`.

No navegador, o caderno roda em Pyodide e só aceita pacotes com wheel WebAssembly; o `torch` e o treino pesado vão com `gpu`.

## 8. Visualizações interativas (Svelte + D3)

Cada figura usa o degrau mais baixo que explica o conceito.

| Degrau | O que é | Onde |
| --- | --- | --- |
| 0 | Texto e fórmula | Artigo |
| 1 | Figura estática: SVG gerado no build, 0 JS | Artigo |
| 2 | Figura em passos: Anterior e Próximo, no lugar de GIF | Artigo |
| 3 | Explorável: island com `client:visible` e dados pré-calculados | Artigo |
| 4 | Caderno no molab | Fora do artigo: botão no texto |
| 5 | Caderno no molab com GPU | Fora do artigo: botão no texto |

O mesmo componente de `src/components/viz/` sem `client:*` é figura estática e com `client:visible` é explorável; nos dois, o SVG está no HTML desde o build. O contrato do componente está em `src/components/viz/CLAUDE.md`, e o uso num post, na skill `post-figura`.

### Regras

- **Dados:** por props, importados no arquivo da figura (`figs/<Nome>.astro`) do JSON ou CSV da pasta do post; nada de `fetch`. Datas chegam como string ISO e o componente converte. O controle lê uma tabela pré-calculada e não recalcula modelo no navegador (RNF-13).
- **Dados calculados:** saem do `data/build.py` do post, rodado na máquina do autor por `uv run scripts/build-data.py <pasta do post>`. O `build.py` tem o próprio bloco PEP 723, lê `data/raw/` e grava ao lado de si o JSON reduzido (3 casas, chaves ordenadas, `indent=2`, UTF-8, LF). O runner grava o `data/data.lock` com o SHA-256 das entradas (o `build.py`, o `build.py.lock` quando há dependência e `raw/`) e das saídas (o resto de `data/`). O CI não roda Python: o `pnpm check:data` refaz os hashes e falha com lock ausente, inválido ou desatualizado e com arquivo de `data/` fora dele. Saídas e lock são gerados: não se editam à mão.
- **D3:** módulos avulsos (`d3-scale`, `d3-shape`, `d3-array`, `d3-format`), nunca o pacote `d3`; só para cálculo, sem `d3-selection` criando ou mudando elemento (exceção: `d3-zoom` e `d3-drag` por action do Svelte). Sem `d3-scale-chromatic`, que devolve cor fora dos tokens.
- **Island:** no degrau 3, `client:visible`; `client:load` só com justificativa no PR. `Stepper` e `Explorable` só existem como island. Os controles saem `disabled` no HTML e habilitam ao hidratar, sem mudar a altura da figura.
- **Moldura:** toda figura dentro de um `Figure.astro`, com a legenda numerada, o "Ver dados" e a proporção reservada pelo `viewBox` e por `width` e `height` (a figura só encolhe). Na estática, o `Figure` é dono do `svg` raiz e da grade; no explorável (prop `island`), o `.svelte` é. A `<figcaption>` é o último filho da `<figure>`, e o "Ver dados" vem num `<details>` logo depois dela.
- **Num post:** cada figura num arquivo `figs/<Nome>.astro`, com o `Figure` e o desenho, e o MDX só o importa e chama (`<Nome number={n} />`). SVG escrito no MDX quebra (o MDX faz de uma linha solta um `<p>`, que fecha o `svg`), e o `pnpm check:svg` reprova. Um desenho que nenhuma primitiva faz pode ser um `.svelte` em `figs/`; o mesmo desenho num segundo post vira primitiva, em tarefa.
- **Idioma:** o texto da figura (legenda, `title`, `summary`, as colunas do "Ver dados" e os rótulos que não vêm dos dados) fica nos dois idiomas no mesmo `figs/<Nome>.astro`, escolhido pelo idioma da página; um `.svelte` o recebe por props. O desenho e os dados são um só para os dois idiomas. Um rótulo que vem dos dados fica como está, e a skill de tradução o aponta na lista de revisão.
- **Geometria** em funções puras de `src/lib/viz/`, testadas no Vitest. **Teto** de 1.000 elementos por figura, contando o `svg` e os descendentes, verificado em `tests/e2e/viz.spec.ts`; acima disso, os dados se reduzem no Python.
- **Passos e movimento:** Anterior e Próximo; animação ligada à rolagem só em CSS, com `@supports` e `prefers-reduced-motion`. Sem GIF. A troca de cor usa `transition-colors`, desligada com `prefers-reduced-motion`.
- **Acessibilidade:** todo gráfico recebe `title` e `summary` (o `aria-label`) e tem o "Ver dados" com a tabela (RNF-04).

### Forma

| Papel | Cor | Token |
| --- | --- | --- |
| Traço, seta, cota, rótulo, guia tracejada | tinta | `ink` |
| Superfície de célula e forma | folha | `sheet` |
| Destaque único (no máximo um por figura) | sanguínea | `highlight` |
| Intensidade (mapa de calor, escala sequencial) | sanguínea em cinco degraus de opacidade: 0,2, 0,4, 0,6, 0,8 e 1 | `highlight` |
| Seleção numa figura de intensidade | contorno de 2 em tinta | `ink` |
| Grade milimetrada | tinta com transparência | `grid`, `grid-strong` |
| Controle interativo | prússia, fora do `svg` | `accent` |

- A prússia nunca entra no `svg` da figura: é do que se clica. O `tests/e2e/viz.spec.ts` confere isso em todo post.
- Medidas em unidades do `viewBox`. **Célula:** quadrado de 24, vão de 4, `sheet` com traço de 1 em tinta; o destaque é a célula em `highlight`. **Tensor:** só a camada da frente tem células; as de trás são placas deslocadas (8, −8). **Seta:** haste de 1 e ponta aberta de dois traços de 8 a ±30°. **Cota:** linha de 1 afastada 12 da forma, marcas de 6 nas pontas, valor em mono 12 a 8 da linha; toda figura tem uma, com medida real. **Grade:** linhas de 1 a cada 8 (`grid`) e reforço a cada 40 (`grid-strong`) num `<pattern>`, com o reforço nas duas bordas do ladrilho.
- **Texto:** rótulos em mono, nunca abaixo de 10 px renderizados a 360 px; no máximo duas notas em texto itálico, sem face nova (§9). Legenda: `Figura N` no estilo do rótulo de seção, seguido do texto em 16 px grafite. "Ver dados" no mesmo rótulo, em grafite, alvo de 24 px; a tabela com o cabeçalho no rótulo e as células em texto 14 px tinta, linhas em `line`.
- **Mapa de calor:** células nos cinco degraus, do menor ao maior valor da matriz, com traço de 1 em tinta; a linha escolhida tem contorno de 2 em tinta por fora das células, sem transição. Sem número nas células: os degraus vizinhos não chegam a 3:1, e os valores vão no "Ver dados" e no texto ao vivo. Rótulos em mono 12 à esquerda das linhas e acima das colunas (girados −90°); a cota `[linhas, colunas]` embaixo.
- **Controles:** abaixo do desenho. Botão em mono 12, tinta, borda de 1, cantos retos, pelo menos 32 px de altura, 60% de opacidade quando desabilitado. Controle deslizante em `accent`, com pelo menos 24 px de altura e rótulo visível. Texto ao vivo em mono 12 grafite.
- Sem sombra, gradiente ou 3D; tudo por token, nos dois temas.

### Biblioteca

| Componente | Uso |
| --- | --- |
| `Vector`, `Matrix`, `Arrow`, `Grid` | Primitivas estáticas, só desenho |
| `Tensor` | Primitiva estática, com cota |
| `Heatmap` | Primitiva: matriz de intensidade (atenção, confusão) |
| `Figure` | Moldura e `svg` raiz da figura estática; no modo island, só a moldura |
| `Explorable` | Um controle deslizante escolhe a linha de uma tabela pré-calculada e alimenta o `Heatmap` |
| `Stepper` | Anterior e Próximo percorrem os passos de uma `Matrix` |

`LineChart`, `BarChart` e `Scatter` entram quando um post pedir.

## 9. Estrutura do repositório e convenções

Um repositório com dois ambientes: Node para o site e Python para os dados dos posts e a checagem dos cadernos. A spec mora em `specs/`, e requisito e código mudam no mesmo PR. As convenções (commits, branches, componentes, rotas) estão no `.claude/CLAUDE.md`.

### Versões

Node LTS em `.node-version`, Python em `.python-version`. O marimo fica no grupo `dev` do `pyproject.toml`, travado no `uv.lock`, para o `marimo check`; o caderno roda no molab, com a versão de lá (ADR-02).

### Dependências pré-aprovadas

As que um agente instala sem perguntar, na versão estável atual (`.claude/CLAUDE.md`, "Pare e pergunte").

| Área | npm | Python (uv) |
| --- | --- | --- |
| Núcleo | `astro`, `@astrojs/mdx`, `@astrojs/markdown-remark`, `@astrojs/svelte`, `svelte`, `@astrojs/sitemap`, `@astrojs/rss`, `@astrojs/check`, `typescript`, `sharp` (dependência direta, por causa do pnpm) | `marimo` |
| Estilo | `tailwindcss`, `@tailwindcss/vite`, `@tailwindcss/typography` | — |
| Conteúdo | `remark-math`, `rehype-katex`, `katex` | — |
| Gráficos | `d3-scale`, `d3-shape`, `d3-array`, `d3-format`, `d3-zoom`, `d3-drag` | — |
| Busca e deploy | `pagefind`, `wrangler` | — |
| Qualidade | `eslint`, `typescript-eslint`, `prettier` (e os plugins oficiais para Astro e Svelte), `svelte-check`, `vitest`, `@testing-library/svelte`, `@playwright/test`, `@axe-core/playwright`, `@lhci/cli`, `linkinator`, `@types/node` | `ruff` |

- As dependências de um caderno e do `data/build.py` de um post ficam no bloco PEP 723 do próprio `.py`, e não no `pyproject.toml`; com dependência, o `uv lock --script` grava o `data/build.py.lock`, que se commita. O `scripts/build-data.py` usa só a stdlib; dependência nova nele é pergunta.
- O `katex` é um só no `pnpm-lock.yaml`: um `overrides` leva o do `rehype-katex` e o do `remark-math` à versão direta, porque marcação e CSS de versões diferentes quebram as fórmulas.

### Fontes tipográficas

- **Arquivos:** IBM Plex Sans Condensed (600 normal), IBM Plex Sans (400 e 600 normal, 400 itálico) e IBM Plex Mono (400 normal), subset `latin`, `woff2`, os do Fontsource 5.3.0 em `src/assets/fonts/` (licença OFL), servidos de `/_astro/fonts/` pela Fonts API (`fontProviders.local()`), sem fonte de outra origem. O nome do arquivo é o hash do conteúdo, o que permite o cache longo (§10).
- **Reserva:** cada família tem uma família de reserva com as métricas dela (`Metric Sans`, `Metric Plex Sans`, `Metric Mono`), e as seis faces do KaTeX admitidas, as suas (`src/styles/katex-metric.css`): a troca de fonte não move o texto (`tests/e2e/quality.spec.ts`, menos de 3 px). Como estão montadas: `.claude/rules/fontes.md`.
- **Preload** só da IBM Plex Sans 400 normal. Duas entradas a mais, só `ttf`, servem à imagem OG (RF-16), sem `<Font>` e sem download pelo leitor.
- **Tetos das fontes da marca:** 3 arquivos e 61.000 bytes na home, na página de tag e na de tipo; 5 arquivos e 110.000 bytes nos posts. Faces admitidas: Plex Sans 400, 600 e 400 itálico, Plex Mono 400 e Plex Sans Condensed 600.
- **Teto do KaTeX**, contado à parte: 6 arquivos e 107.000 bytes, com `KaTeX_Main-Regular`, `KaTeX_Math-Italic`, `KaTeX_Size2`, `KaTeX_Size1` (`\sum` inline), `KaTeX_Main-Bold` (`\mathbf`) e `KaTeX_AMS-Regular` (`\mathbb`). Família fora dessa lista (`\mathcal`, `\textit`) pede uma tarefa, que traz a face e a reserva dela.
- **Guarda:** `tests/e2e/font-budget.spec.ts`, na home, nos posts, na primeira tag e no primeiro tipo; qualquer outro `.woff2` fora de `/_astro/fonts/` reprova. Mudar a lista ou os tetos é decisão de escopo: a tarefa mede antes com `node scripts/measure-katex-fonts.mjs` (o tempo até a math, porque o KaTeX usa `font-display: block`). O pior caso dos dois tetos juntos, a `fixture-formulas`, está na passada de fixtures do Lighthouse. O LCP não mede o custo das fontes: no Lighthouse 13, o LCP simulado dos posts é igual ao FCP.

## 10. Deploy, CI/CD e ambientes

O deploy roda no GitHub Actions, e não no build da Cloudflare, porque o build precisa de Node e de Python com uv no mesmo job. O Wrangler envia o `dist/` pronto e o Worker.

### `wrangler.jsonc` (Static Assets e Worker só para `/api/*`)

- Os Static Assets do `dist/`, o Worker de `worker/index.ts` só em `/api/*` (`run_worker_first`) e o D1 `blog-votes`. Sem Cache API: o Worker roda em todo pedido de `/api/*`, e a contagem precisa chegar fresca. Os headers da API estão em `worker/votes.ts`.
- A produção atende em `pedroknoll.com` (Custom Domain) e em `blog.p-giacometo.workers.dev`, sem Version URLs.
- O `env.preview` é o Worker `blog-preview`, com o D1 `blog-votes-preview`, as mesmas migrações, Version URLs e o próprio `VOTE_IP_SALT`, sem a rota da produção.
- Os detalhes de cada campo, dos tokens e dos secrets estão em `.claude/rules/cloudflare.md`.

### Headers e redirecionamentos

A Cloudflare lê `_headers` e `_redirects` do `dist/`. Uma requisição herda os headers de todas as regras que casam, com os valores repetidos unidos por vírgula; `! Nome` remove um header herdado; o limite é de 100 regras e 2.000 caracteres por linha. Por isso o `_headers` é gerado no build, pela integração `src/integrations/headers.ts` (hook `astro:build:done`):

1. Regra `/*` com `Strict-Transport-Security: max-age=63072000; includeSubDomains` (sem `preload`, por decisão: entrar na lista de preload dos navegadores é fácil, e sair leva meses), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()` e a CSP: `default-src 'none'; script-src 'self' 'wasm-unsafe-eval' https://static.cloudflareinsights.com` mais os hashes; `style-src 'self' 'unsafe-inline'; style-src-elem 'self'` mais os hashes; `style-src-attr 'unsafe-inline'; img-src 'self'; font-src 'self' data:; connect-src 'self' https://app.kit.com; frame-src https://giscus.app; base-uri 'none'; form-action https://app.kit.com; frame-ancestors 'self'`. Sem `X-Frame-Options: DENY`. Os hashes `sha256` saem do `dist/`: todo `<script>` inline executável e todo `<style>` dos `.html` e dos `.svg`; post novo com script inline entra no build seguinte, sem lista à mão (RNF-14). O motivo de cada diretiva está em `.claude/rules/csp.md`.
2. Nenhuma regra de `/notebooks/` nem origem do Pyodide (RNF-07).
3. A regra de cache `/_astro/:file` (abaixo) e a regra `https://:version.:subdomain.workers.dev/*` com `X-Robots-Tag: noindex`, que vale no `workers.dev` e não no domínio próprio.
4. O build falha acima de 100 regras (RNF-07) ou com uma linha de mais de 2.000 caracteres.

Há uma CSP só, na regra `/*`. Uma CSP própria de rota, se um dia houver, usa `! Content-Security-Policy` seguido da nova no mesmo bloco. O `www` redireciona para a raiz por uma Redirect Rule da zona; o site não tem `_redirects`.

O `astro preview` e o Lighthouse não aplicam o `_headers`; o `wrangler dev` aplica. O teste "toda página" de `tests/e2e/spec-11.spec.ts` lê o `dist/_headers`, aplica a CSP efetiva a cada página por `page.route` e exige zero violações.

### Ambientes

| Ambiente | Gatilho | URL | Rascunhos |
| --- | --- | --- | --- |
| Local | `pnpm dev` / `pnpm exec wrangler dev` | `localhost:4321` / `:8787` | Visíveis |
| Preview | Cada PR | O alias `pr-<N>` do Worker `blog-preview`, comentado no PR | Visíveis |
| Produção | Merge em `main` | `SITE_URL`: `https://pedroknoll.com` | Ocultos |

`SHOW_DRAFTS`, `SHOW_FIXTURES` e `NOTEBOOK_REF` não têm prefixo `PUBLIC_`: só o build as lê.

### Pipeline (`.github/workflows/ci.yml`)

1. **Setup:** pnpm, Node LTS e uv, com cache do store do pnpm e do uv.
2. **Lint e tipos** (job `lint`): `pnpm lint` (UTF-8 sem BOM em `src/`, `pnpm check:data`, ESLint e Prettier) e, em passos próprios, `astro check`, `pnpm check:svelte`, `pnpm check:worker`, `uv run ruff check`, `uv run marimo check --strict` nos cadernos, em que um aviso reprova, e `pnpm check:translations`, que compara o `sourceHash` de cada tradução com o SHA-256 do original e, com hash diferente, deixa um `::warning` no arquivo em inglês e sai com 0 (§6).
3. **Testes unitários:** `pnpm vitest run`, em `tests/unit/`.
4. **Build:** `pnpm build` sem `SHOW_DRAFTS`, seguido de `scripts/check-no-fixtures.mjs`, que reprova fixture no `dist/`; depois, `SHOW_FIXTURES=true pnpm build --outDir dist-fixtures`, o build de teste.
5. **Verificações do artefato**, em paralelo ao E2E:
   - `artifact-checks`: `pnpm check:links`, `pnpm check:js` e `pnpm check:svg` no `dist/` e no `dist-fixtures`; cada passo roda mesmo se o anterior falhar.
   - `lighthouse` e `lighthouse-fixtures` (RNF-01). O escopo sai do diff contra a base do PR ou do push (`scripts/lighthouse-scope.mjs`): diff só em pastas de post publicado é o modo `posts`, em que o `lighthouse` mede a home e esses posts e o `lighthouse-fixtures` roda sem medir, para o deploy não ficar `skipped`; qualquer outro diff, diff vazio ou base não achada é o modo `sample`, em que o `lighthouse` mede a home e a amostra do RNF-01. Relatórios nos artifacts por 14 dias.
   - Fora do PR e do deploy, o workflow `lighthouse-all.yml` mede a home e todos os posts publicados (`LIGHTHOUSE_MODE=all`): toda segunda-feira, por `workflow_dispatch` e nos PRs que mudam esse workflow, o `lighthouserc.cjs` ou a amostra. Falha avisa pelo e-mail do Actions.
6. **E2E:** Playwright e axe, só no Chromium, contra `astro preview` do build de teste.
7. **API** (job `api`): Playwright de `tests/api/` contra `wrangler dev` com D1 local (`VOTES_WRITE=local`, sal `teste`), sem token nem D1 remoto.
8. **Deploy:**
   - Em PR: build com `SHOW_DRAFTS=true` e o commit do PR em `NOTEBOOK_REF`, e `wrangler versions upload --env preview`, que gera a URL de preview. O preview não usa token, D1 nem sal de produção.
   - Em `main`: depois do E2E, dos dois Lighthouse, do `artifact-checks` e do `api`, no GitHub Environment `production`, que só a `main` alcança. As migrações do D1 rodam nos dois bancos antes do `wrangler deploy --env=""`, e o passo confere que o `VOTE_IP_SALT` está no Worker antes de publicar.

### Cache na edge

- `/_astro/:file` e `/_astro/fonts/:file`: `Cache-Control: public, max-age=31536000, immutable`. O Vite e a Fonts API põem o hash do conteúdo no nome; o placeholder casa um segmento só, e o `cache.spec.ts` exige que cada fonte de `dist/_astro/fonts/` tenha os bytes de um arquivo de `src/assets/fonts/`. Um 404 em `/_astro/` também recebe o `immutable`.
- HTML: o padrão da Cloudflare (`public, max-age=0, must-revalidate`, com `ETag`).
- `/api/votes`: `Cache-Control: no-store`, no Worker.

## 11. Critérios de aceite e testes

Uma tarefa só fecha quando os cenários dela passam no CI. Os cenários abaixo cobrem os requisitos de maior risco; os outros usam os critérios da §3 e da §4.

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

Funcionalidade: CSP única, regra /* [RNF-06, RNF-07]
  Cenário: toda página
    Dado o dist/_headers gerado
    Quando inspeciono os headers efetivos de / e de cada post publicado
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

Funcionalidade: Dois idiomas [P5, RF-12, RNF-09]
  Cenário: post nos dois idiomas
    Dado um post com index.mdx e index.en.mdx
    Quando o build roda
    Então /blog/<slug>/ tem lang="pt-BR" e /en/blog/<slug>/ tem lang="en"
    E cada uma tem hreflang pt-BR, en e x-default, com o x-default no pt-BR
    E o seletor de idioma de cada uma leva à outra

  Cenário: tradução obrigatória
    Dado um post com draft: false sem index.en.md nem index.en.mdx
    Quando o build roda
    Então o build falha citando a pasta

  Cenário: tradução desatualizada
    Dado um index.en.mdx cujo sourceHash não é o SHA-256 do index.mdx da pasta
    Quando o pnpm check:translations roda
    Então ele sai com 0 e deixa um ::warning no arquivo em inglês

Funcionalidade: Busca por idioma [RF-15]
  Cenário: a busca do /en/ só acha inglês
    Dado o índice do build de teste
    Quando o leitor busca em /en/ um termo que está nos dois idiomas de um post
    Então os resultados levam só a /en/blog/

Funcionalidade: Votos nos dois idiomas [RF-25]
  Cenário: o voto é do post
    Dado um post nos dois idiomas
    Quando o leitor vota em /en/blog/<slug>/
    Então o total de /blog/<slug>/ sobe junto
```

### Onde cada cenário roda

| Cenário | Fixture | Teste |
| --- | --- | --- |
| Caderno no molab (os três primeiros) | `fixture-mdx` (com caderno, sem e com `gpu`) e `fixture-md` (sem caderno) | grupo "Caderno no molab" de `tests/e2e/spec-11.spec.ts`, com a ref `main` |
| Caderno inexistente | — | "quebra o build com caderno inexistente", em `tests/unit/notebook.test.ts` |
| CSP única | todas as páginas e a `fixture-mdx` | "toda página", em `tests/e2e/spec-11.spec.ts` |
| Rascunhos | o rascunho `fixture-rascunho` (`draft: true`, com a tag `so-rascunho`, que só ele tem) | E2E; o tipo só com rascunho, em `tests/unit/kind.test.ts` |
| Gráfico acessível | `fixture-mdx` | `tests/e2e/explorable.spec.ts` e `tests/e2e/viz.spec.ts` |
| Figura estática | `fixture-mdx` | `tests/e2e/figure.spec.ts` e `tests/e2e/viz.spec.ts` |
| Índice do post | `fixture-mdx` (4 h2) e `fixture-sem-titulos` (sem índice) | `tests/e2e/` |
| Comentários | `fixture-mdx`, com o widget num stub (`tests/e2e/giscus.ts`) | `tests/e2e/comments.spec.ts`, em `/blog/` e em `/en/blog/` (`giscus.app/en/widget`, o mesmo termo); a URL e a sessão em `tests/unit/giscus.test.ts` |
| Voto e compartilhar (RF-23) | `fixture-mdx` e `fixture-sem-titulos` (post curto) | `tests/e2e/post-actions.spec.ts` |
| Post nos dois idiomas | `fixture-mdx` e o `index.en.mdx` dela | `tests/e2e/languages.spec.ts` (`lang`, `hreflang` e seletor); o head de cada página nos dois idiomas, em `tests/e2e/seo.spec.ts` |
| Tradução obrigatória e desatualizada | — | Vitest: a obrigatória em `tests/unit/translations.test.ts`, a desatualizada em `tests/unit/translations-hash.test.ts` |
| Busca por idioma | `fixture-mdx` e o `index.en.mdx` dela | `tests/api/search-csp.spec.ts`, sob a CSP efetiva, com o mesmo termo buscado em `/` e em `/en/` |
| Votos nos dois idiomas | `fixture-mdx` | `tests/api/votes.spec.ts`, com o botão da página em inglês e o total lido na em pt-BR |

### Fixtures

Pastas `src/content/posts/fixture-<nome>/`, que só o build de teste carrega (`SHOW_FIXTURES=true`): sem a variável, o glob do loader nem as lê, e `scripts/check-no-fixtures.mjs` reprova fixture no `dist/` de produção. Com ela, a fixture é um post publicado como os outros, e, como eles, nos dois idiomas: a `fixture-md` e a `fixture-mdx` ganham o inglês na T-186, e as outras na T-197. Pasta de post real nunca começa com `fixture-`.

| Fixture | Tipo | Cobre |
| --- | --- | --- |
| `fixture-md` | `prototype`, `.md` | `updatedDate`, h2 a h4, código, fórmula, citações e apêndice |
| `fixture-mdx` | `article` | Figuras, exploráveis, dados pré-calculados, `Callout`, citações (uma sem marcador), fórmulas inline e em bloco no primeiro viewport do celular (`\sum`, `\mathbf`, `\mathbb`) e, no fim, o caderno `notebooks/prova.py`, chamado sem e com `gpu`, com a sessão commitada |
| `fixture-sem-titulos` | `article` | Capa, data de 2099, só parágrafos |
| `fixture-formulas` | `article`, `.md` | O pior caso de fórmula (33 inline, 10 em bloco, os 6 arquivos do KaTeX), sem fórmula no primeiro viewport, e ênfase, negrito e código inline no primeiro parágrafo |

### Níveis de teste

| Nível | Ferramenta e lugar | O que cobre |
| --- | --- | --- |
| Unit | Vitest, `tests/unit/` | `src/lib` (ordenação, filtros, rascunhos, tempo de leitura, SEO), as funções do `_headers`, a geometria das figuras |
| Caderno | `marimo check --strict`, no job `lint` | O caderno é um marimo válido |
| E2E | Playwright e axe-core, `tests/e2e/`, contra o `astro preview` do build de teste, num projeto por idioma | Os cenários acima, navegação, busca e tema; o que confere texto visível roda em pt-BR e em inglês (RNF-04) |
| API | Playwright, `tests/api/`, contra o `wrangler dev` com D1 local | Os votos (RF-25) e a busca sob a CSP efetiva (RF-15, RNF-07) |
| Artefato | Lighthouse CI, JS por página e por island, links, `_headers`, `check:svg` | RF-09, RNF-01, 02, 05, 06 e 07 |

Teste de funcionalidade roda na fixture, nunca num post publicado: editar ou apagar um post não quebra teste. As checagens de qualidade (axe, links, JS por página, `check:svg`) rodam em todo post publicado e em cada fixture, sem lista à mão (RNF-14); o Lighthouse roda em cada fixture e, no PR, na amostra de posts do RNF-01, e todo post publicado passa por ele no passe semanal. A troca de fonte é medida pela posição dos elementos: `tests/e2e/quality.spec.ts` segura os `.woff2` até a primeira pintura, no viewport móvel do Lighthouse (412 × 823), e reprova deslocamento vertical de 3 px ou mais; a `fixture-mdx` e a `fixture-formulas` põem nesse viewport as fórmulas e a ênfase que a prova precisa.

## Fontes

- [Upgrade to Astro v7](https://docs.astro.build/en/guides/upgrade-to/v7/): Vite 8, compilador Rust, Sätteri como padrão, `compressHTML: 'jsx'`, `src/fetch.ts` reservado
- [Markdown in Astro](https://docs.astro.build/en/guides/markdown-content/): `markdown.processor` com `unified()` ou `satteri()`
- [Content Loader API](https://docs.astro.build/en/reference/content-loader-reference/): opções do `glob()`, incluindo `generateId`
- [astro/zod](https://docs.astro.build/en/reference/modules/astro-zod/): re-export do Zod 4
- [Syntax Highlighting](https://docs.astro.build/en/guides/syntax-highlighting/): `markdown.shikiConfig` com `themes`
- [Internationalization (i18n) Routing](https://docs.astro.build/en/guides/internationalization/) e [astro:i18n](https://docs.astro.build/en/reference/modules/astro-i18n/): `routing.prefixDefaultLocale: false`, `Astro.currentLocale`, `getRelativeLocaleUrl`; o Astro não traduz segmentos de rota
- [@astrojs/sitemap](https://docs.astro.build/en/guides/integrations-guide/sitemap/): a opção `i18n`, com os `xhtml:link` alternativos
- [Pagefind: Multilingual search](https://pagefind.app/docs/multilingual/): um índice por `<html lang>`, sem configuração
- [Cloudflare Workers: Static Site Generation](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/): com `404-page`, o `404.html` mais próximo do caminho
- [Zod 4: migration guide](https://zod.dev/v4/changelog): `z.url()`, parâmetro `error`, `z.strictObject()`
- [Deploy your Astro Site to Cloudflare](https://docs.astro.build/en/guides/deploy/cloudflare): Workers recomendado, `wrangler.jsonc`
- [Cloudflare Workers: Headers](https://developers.cloudflare.com/workers/static-assets/headers/): `_headers`, união por vírgula, detach com `!`
- [Cloudflare Workers: Limits](https://developers.cloudflare.com/workers/platform/limits/): 25 MiB por arquivo, 20.000 arquivos, 100 regras de `_headers`
- [Workers vs. Pages (compatibility matrix)](https://developers.cloudflare.com/workers/static-assets/compatibility-matrix)
- [molab](https://docs.marimo.io/guides/molab/): caderno a partir do GitHub, `/wasm`, prévia estática, GPU e painel Compute (o comportamento medido está no [PR #78](https://github.com/Pedroknoll/blog_pedro-knoll/pull/78))
- [HTML Standard, §13.2.6.5](https://html.spec.whatwg.org/multipage/parsing.html#parsing-main-inforeign): as tags que tiram o parser do SVG, a lista do `check:svg`
- [huggingface/blog](https://github.com/huggingface/blog): o modelo de autoria

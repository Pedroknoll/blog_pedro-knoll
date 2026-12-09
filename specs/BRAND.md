# pk.log · Marca

Fonte de verdade da identidade visual e verbal do pk.log, dentro e fora do site: nome, conceito, símbolo, cores, tipografia, ícones, voz e peças gráficas. Os componentes do site, com a forma e o comportamento de cada um, estão na SPEC (§3 e §8). O manual visual interativo é um artefato à parte; se divergirem, vale este arquivo.

## 0. Como usar este arquivo

- **Decisão** é regra fechada. **Sugestão** é ponto de partida, que se ajusta ao código e à SPEC.
- Os tokens de cor do CSS são a lista fechada de `.claude/rules/marca.md`; a §4 dá o pigmento de cada um.

## 1. Marca

| Item | Valor | Regra |
| --- | --- | --- |
| Nome | **pk.log** | Decisão. Sempre minúsculo, sem espaço, com o ponto. |
| Endereço | **pedroknoll.com** | Decisão. O domínio leva o nome completo; a marca, as iniciais. |
| Autor | **Pedro Knoll** | Assinatura à mão no certificado e nas peças gráficas; no site, só depois de uma tarefa medir o custo. |
| Saudação | **Olá, eu sou o Pedro. 👋** | Só "Pedro" na fonte de display. A mão é o ícone em pixel `aceno.svg`, nunca o emoji do sistema. |
| Apresentação | **Aqui documento meus aprendizados e experimentos sobre Inteligência Artificial.** | Decisão. Logo abaixo da saudação. |
| Descrição curta | **Aprendizados e experimentos em IA** | Bio, avatar, meta description, assinatura vertical. |

**Grafias.** Certo: `pk.log`. Errado: `PK.LOG`, `PK Log`, `PK'log`, `Pk.Log`.

**Significado.** "pk" são as iniciais de Pedro Knoll. "log" é o log de treino de um modelo, o diário de bordo dos aviadores e o blog. Na assinatura, "pk" vem na fonte de display e "log" em mono. O ponto é sempre terracota e é o nó central do símbolo.

**Vocabulário editorial.** Cada texto é um **post**, sem fólio. Datas no formato `21.out.2026`.

## 2. Conceito

O pk.log é um **caderno de anotações de inventor**, no espírito de Leonardo, Santos Dumont, Michelangelo, Ada Lovelace e Turing. Os mestres entram como **método, nunca como imagem**: nada de rostos, quadros famosos, Homem Vitruviano ou ilustrações de época.

Princípios:

- **Esboço antes da fórmula.** Todo conceito ganha um desenho antes de uma equação.
- **Tirar o excesso.** Textos e interfaces cortam o que não ajuda.
- **Planos abertos.** Cadernos, dados e erros ficam públicos (como os planos da Demoiselle).
- **Curiosidade com método.** Perguntar "e se?" e medir a resposta.

A linguagem visual tem três camadas:

1. **Base técnica e limpa:** fundo liso, grade de engenharia, tipografia precisa.
2. **Traço à mão por cima:** linhas de construção, cotas, uma nota à margem por seção.
3. **Pixel de terminal:** só nos ícones e no favicon.

A marca **não é** pastiche renascentista, nem futurismo de neon, cérebros brilhando e robôs.

## 3. Símbolo

**Desenho.** Um K formado por um grafo de cinco nós e quatro arestas, como um pedaço de rede neural, dentro de um círculo. Em viewBox 100×100:

- Haste de (37,22) a (37,78); pernas do nó central (37,50) até (67,22) e (67,78), raios de um mesmo arco (r = 41).
- Círculo r = 44, traço 3. Arestas com traço 6 e pontas redondas. Nós das pontas r = 4,5; nó central r = 8, em terracota, com halo da cor do fundo. É o ponto de pk**.**log.

**Versões** (`src/assets/brand/`):

| Arquivo | Uso |
| --- | --- |
| `pklog-simbolo.svg` | Padrão, fundo claro. |
| `pklog-simbolo-escuro.svg` | Fundo escuro (cianotipia). |
| `pklog-simbolo-currentcolor.svg` | Inline: traço e nós das pontas em `currentColor`, nó central em `brand`, halo em `surface`. Sem `<title>`, `role`, tamanho nem hex; decorativo, com `aria-hidden` no uso. |
| `pklog-simbolo-construcao.svg` | Peças grandes (capa, sobre, abertura de slides), com as linhas de construção. Nunca pequeno. |
| `pklog-simbolo-pixel.svg` e os favicons | Abaixo de 24 px: pixel 16×16, sem os nós das pontas. |
| `pklog-simbolo-404.svg` e `pklog-simbolo-404-en.svg` | Só a página 404 (abaixo), um por idioma. |

**Assinatura.** Símbolo e nome em HTML e CSS, nunca em imagem, para usar as fontes da marca: o símbolo a 1,55em e a 0,42em do nome, decorativo, em tinta; o "pk" em display 600 a 1,08em; o ponto em terracota; o "log" em mono 400 a 0,8em, com letter-spacing de −0,02em (`src/components/ui/Header.astro` e `Wordmark.astro`). Versão vertical: o símbolo em cima, o nome e a descrição curta em mono maiúsculo pequeno (letter-spacing 0,16em).

**Área de proteção:** ¼ do diâmetro do círculo em volta. **Tamanhos mínimos:** símbolo 24 px; pixel 16 px; assinatura horizontal 100 px de largura.

**Versão 404.** O símbolo perdeu um nó, no mesmo viewBox:

- O círculo fica tracejado (5 cheio, 4 vazio), em prússia.
- A haste, a perna de cima e os nós (37,22), (37,78) e (67,22) não mudam, em tinta.
- A perna de baixo vira uma aresta pontilhada em tinta (traço 3, pontos redondos a cada 6), até o nó (67,78), vazio: r = 6, contorno de 2 em tinta, miolo da cor do fundo.
- O nó central continua em terracota, sobre um halo de r = 9,5.

Ele entra numa folha arrancada de caderno, em proporção A5 (cotas `148 mm` e `210 mm`), com escala uniforme de 1,2: da esquerda para a direita, uma linha em tinta, a faixa da espiral com os furos, a borda em zigue-zague e a folha com contorno tracejado em lápis. Duas notas à margem, "estava aqui" e "nó não encontrado", com uma seta curva até o nó vazio; o `pklog-simbolo-404-en.svg` é o mesmo desenho, com as notas em inglês (§10). Cores por `currentColor`, nos dois temas; decorativa.

**Proibido:** esticar, achatar ou girar; cor fora da paleta; sombra, brilho ou gradiente; sobre foto sem fundo sólido.

## 4. Cores (pigmentos)

Fundo **sempre liso**, sem textura e sem vinheta.

### Tokens

| Pigmento | Token do CSS | Claro (velino) | Escuro (cianotipia) | Papel |
| --- | --- | --- | --- | --- |
| papel | `surface` | `#FAF9F5` | `#0E2236` | Fundo da página. |
| folha | `sheet` | `#F0EEE6` | `#163250` | Superfícies: código, cartões, faixa do caderno. |
| tinta | `ink` | `#2A2118` | `#E8EEF3` | Texto principal (tinta ferrogálica). |
| grafite | `muted` | `#5E5345` | `#A9BACB` | Texto secundário. |
| lápis | `pencil` | `#7B6F5A` | `#869EB6` | Metadados (limite abaixo). |
| linha | `line` | `rgba(60,40,20,.16)` | `rgba(232,238,243,.18)` | Bordas e divisórias. |
| prússia | `accent` | `#1F4B7A` | `#8DB8E8` | **Cor principal.** Links, hover e foco. |
| terracota | `brand` | `#C2571C` | `#F09A5C` | **Marca.** Só o nó central do símbolo e o ponto do nome. |
| latão | — (só no Shiki) | `#84601A` | `#D9B85C` | Número no código. |
| sanguínea | `highlight` | `#A3392A` | `#EE8A74` | Função no código; destaque e intensidade das figuras. |
| verdete | `success` | `#2E6B5A` | `#7CC7AE` | String no código; sucesso da newsletter. |
| ouro | — (só no `aceno.svg`) | `#F5B82E` | `#F5B82E` | **Exceção:** só a mão da saudação. |
| contorno-px | — (só no `aceno.svg`) | `#2A2118` | `#2A2118` | Contorno da mão, nos dois modos. |
| grade / grade forte | `grid` / `grid-strong` | `rgba(42,33,24,.03)` / `.065` | `rgba(232,238,243,.025)` / `.055` | Grade milimetrada. |
| grade-px | — | `rgba(42,33,24,.07)` | `rgba(232,238,243,.07)` | Grade dos ícones em pixel, só em documentação. |

### Regras de cor (decisões)

- **Proporção:** papel ~68%, tinta ~20%, prússia ~7%, latão, sanguínea e verdete ≤ 5% somados.
- **Prússia só no que é interativo:** links, hover e foco, e nada mais.
- **Terracota só na marca:** o nó central do símbolo e o ponto da assinatura, em todas as versões do site (símbolo, favicon, 404, OG); nunca link, foco, figura nem destaque. Na interface, nenhuma outra cor de destaque além da mão; contagens e metadados ficam em tinta, grafite ou lápis.
- **Latão, sanguínea e verdete** ficam no código; a sanguínea também nas figuras, e o verdete no sucesso da newsletter, a única cor de sucesso da interface. Nunca marcam tipo, aviso, erro ou resultado, e nunca são fundo de página.
- **Latão nas peças físicas:** fora da tela, o latão também é o nó do símbolo no caderno físico e no adesivo (§11).
- **Ouro** só na mão da saudação, sempre com contorno em tinta.
- **Pergaminho** (`#EADFC8`, com folha `#DFD2B6`, grafite `#5A4D3C`, lápis `#8E7E64`, latão `#765514`, sanguínea `#9E3526` e verdete `#2B6454`) só nas peças gráficas (§11), nunca no site.
- **Temas:** o claro é o padrão; o escuro segue `prefers-color-scheme` até o leitor escolher. Na interface, os nomes são **Claro** e **Escuro**; "velino" e "cianotipia" são nomes internos.

### Contraste medido (WCAG)

| Cor | Papel claro | Folha clara | Papel escuro | Folha escura |
| --- | --- | --- | --- | --- |
| tinta | 15,0 | 13,6 | 13,8 | 11,2 |
| grafite | 7,1 | 6,5 | 8,1 | 6,6 |
| lápis | 4,7 | 4,2 | 5,8 | 4,7 |
| prússia | 8,5 | 7,7 | 7,8 | 6,3 |
| latão | 5,4 | 4,9 | 8,4 | 6,8 |
| sanguínea | 6,3 | 5,7 | 6,6 | 5,3 |
| verdete | 5,9 | 5,4 | 8,2 | 6,6 |
| terracota | 4,3 | 3,9 | 7,3 | 5,9 |

- **Lápis sobre folha clara** (4,2) fica abaixo de 4,5: lápis não é texto menor que 24 px sobre folha clara; aí vai grafite. O comentário de código não usa lápis: é grafite (`#5E5345`) no claro e `#869EB6` no escuro.
- **Figuras** (sanguínea como `highlight`): destaque × folha 5,7 / 5,3; destaque × papel 6,3 / 6,6; tinta × papel 15,0 / 13,8; mapa de calor, degrau 1 a 5 × papel, de 1,4 a 6,3 / 6,6; degraus vizinhos entre si, 1,4 a 1,5 (claro / escuro).
- **Terracota** não é texto corrido: o nó é elemento gráfico (mínimo 3:1) e o ponto faz parte do logotipo. Nó × traço em tinta: 3,5 no claro e 1,9 no escuro; o halo da cor do fundo separa os dois (na versão pixel, o nó não encosta no traço).
- **Sucesso da newsletter**, sobre o verdete a 12% do papel: rótulo em verdete 5,0 / 6,4; tinta 12,7 / 10,8; grafite 6,0 / 6,4; papel sobre o círculo em verdete 5,9 / 8,2.

## 5. Tipografia

Três famílias da superfamília IBM Plex, pela Fonts API do Astro, com arquivos locais (`.claude/rules/fontes.md`).

| Papel | Fonte | Pesos | Regras |
| --- | --- | --- | --- |
| Display | **IBM Plex Sans Condensed** | 600 | Só 600 normal, sem itálico declarado. |
| Texto | **IBM Plex Sans** | 400, 400 itálico, 600 | 18 px, entrelinha 1,65, coluna de ~65 caracteres. |
| Código, rótulos, datas, cotas | **IBM Plex Mono** | 400 | Rótulos em maiúsculas, letter-spacing de 0,08 a 0,14em. |

**Regras (decisão).**

- A display vale para a assinatura, a saudação, os títulos dos itens, o h1 de página, o h2 da prosa e a 404. O h3 é texto 600.
- Um trecho em itálico num título usa o itálico que o navegador sintetiza, sem arquivo a mais. Sem tamanho mínimo próprio.
- Face nova só depois de uma tarefa medir o custo (SPEC §9).
- Títulos com `text-wrap: balance`.

**Escala (px):** display 64 · h1 44 · h2 30 · h3 22 · texto 18 · rótulo 12 (letter-spacing 0,1em). O h1 de página fica em 36 px abaixo de `sm`. As exceções de cada página estão na SPEC.

## 6. Elementos gráficos

| Elemento | Regra |
| --- | --- |
| **Grade milimetrada** | Linhas de 1 px a cada 8 px, reforço a cada 40 px, em `grid` e `grid-strong`. **Só em capas, diagramas e peças gráficas; nunca atrás de texto corrido.** |
| **Linhas de construção** | Tracejado fino em prússia, passando além da forma, como num esboço. Em diagramas e no símbolo grande. |
| **Cotas** | A linha de medida do desenho técnico (traço com marcas nas pontas e o valor em mono): formato de tensor `[batch, 512, 768]`, tempo, tamanho de modelo. Todo diagrama tem uma. |
| **Nota à margem** | Texto itálico, com um traço ou seta curva, levemente inclinada (−1,5°). Uma por seção. |

## 7. Ícones em pixel

- **Grade 12 × 12, uma cor (`currentColor`), cantos retos, sem suavização** (`shape-rendering: crispEdges`), em 12, 24, 36 ou 48 px. Ficam em `src/assets/brand/icones/`.
- **Exceção:** a mão da saudação (`aceno.svg`) é 16 × 16, com corpo em ouro e contorno em contorno-px, em 16, 32 ou 48 px. É o único ícone animado: dois quadros alternando 4 vezes e uma pausa (3,2 s, contínuo), classes com prefixo `pka-`, parado com `prefers-reduced-motion: reduce`.
- **Ícones (decisão):** `icone-artigo.svg` (folha) e `icone-prototipo.svg` (frasco), dos tipos (§8); `icone-fogo.svg` (mais votados); `icone-busca.svg` (lupa); `icone-rss.svg`; `icone-email.svg` (envelope com check, sucesso da newsletter); `icone-sol.svg` e `icone-lua.svg` (tema); `icone-relogio.svg` (tempo de leitura); `icone-voto.svg` (triângulo de 10×8, antes da contagem). Todos parados. O filtro é um `select` nativo, sem ícone.

## 8. Sistema de conteúdo

O post tem um eixo só, o **tipo**, sem nível e sem tema. O tipo não tem cor: distingue-se pelo ícone, em tinta, e não muda a estrutura nem o layout do post.

### Tipos (decisão)

| Tipo | Ícone | O que é |
| --- | --- | --- |
| **Artigo** | folha (`icone-artigo.svg`) | Explica uma ideia ou conta um aprendizado, do problema ao resultado. |
| **Protótipo** | frasco (`icone-prototipo.svg`) | Mostra algo construído e funcionando: o que faz, como foi feito e onde quebra. |

Qualquer tipo pode ter cadernos marimo. O frontmatter está na SPEC §6.

## 9. Componentes

Os componentes do site, com a forma e o comportamento, estão na SPEC: os comuns em §3 ("Elementos comuns"), cada página e cada bloco no seu RF, e as figuras em §8 ("Forma").

## 10. Voz

Um colega experiente puxando a cadeira ao lado, com uma pitada de inventor curioso.

- Fala **"eu"** quando conta o que aprendeu e testou, e **"vamos"** quando conduz um passo a passo.
- Mostra o erro e mede o que afirma.
- Termo técnico sempre, explicado na primeira vez que aparece.
- Título = verbo ou coisa concreta + condição real ("Fine-tuning de um modelo pequeno numa GPU de 16 GB").
- Se não rodou na bancada, não entra no caderno.

| Diga | Evite |
| --- | --- |
| Vamos treinar e ver onde quebra. | Neste artigo, exploraremos de forma abrangente o processo de treinamento. |
| Na primeira tentativa a acurácia ficou em 61%. Eis o porquê. | Resultados incríveis em poucos minutos! |
| Embedding é um endereço num mapa de significados. | Embeddings são representações vetoriais densas de alta dimensionalidade. |
| Fine-tuning de um modelo pequeno numa GPU de 16 GB | O guia definitivo de fine-tuning que vai mudar sua carreira |

### Em inglês

A mesma pessoa falando inglês, e não a frase em português vertida palavra por palavra. O inglês é o de quem fala com um colega: direto, informal sem gíria, em inglês americano (`en_US`, como o `og:locale`).

- **"I"** quando conta o que aprendeu e testou, **"let's"** quando conduz um passo a passo; **"we"** só no passo a passo, com o leitor dentro.
- Contrações (`it's`, `don't`, `didn't`), frases curtas e voz ativa.
- O termo técnico explicado na primeira vez, como no pt-BR, e no termo que a área usa em inglês; uma palavra que o pt-BR tomou do inglês (fine-tuning, embedding) volta como está.
- Título em sentence case, sem Title Case: verbo ou coisa concreta + condição real (`Fine-tuning a small model on a 16 GB GPU`).
- Números como o inglês escreve: ponto decimal (`0.61`), vírgula no milhar (`12,000`), espaço antes da unidade (`16 GB`) e `61%` colado.
- Sem o molde do português: nada de `In this article, we will…`, de falso cognato (`actually` não é "atualmente", `eventually` não é "eventualmente", `realize` não é "realizar") nem de ordem de frase calcada no original.

| Say | Avoid |
| --- | --- |
| Let's train it and see where it breaks. | In this article, we will comprehensively explore the training process. |
| On the first try, accuracy landed at 61%. Here's why. | Amazing results in just a few minutes! |
| An embedding is an address on a map of meanings. | Embeddings are dense, high-dimensional vector representations. |
| Fine-tuning a small model on a 16 GB GPU | The ultimate fine-tuning guide that will change your career |

### Microtextos

Os textos da interface estão em cada requisito da SPEC §3, em pt-BR, e seguem esta voz: curtos e concretos. Os do inglês ficam no dicionário `en` de `src/i18n/`, que segue estas regras:

- A mesma função e o mesmo lugar do pt-BR, com o texto que um falante de inglês escreveria. Um rótulo mais longo que o do pt-BR é conferido a 360 px.
- Sentence case em botões, títulos e links (`Most voted`, `Start here`); os rótulos `/ …` das seções ficam em maiúsculas, como no pt-BR (`/ RECENT`, `/ IN THIS ARTICLE`).
- Imperativo nas ações (`Vote`, `Copy link`, `Subscribe for free`) e particípio no estado que vem depois (`Voted`, `Copied`).
- Os termos da marca são fixos: caderno é `notebook`, bancada é `bench`, artigo é `article` e protótipo é `prototype`.

Os microtextos que carregam a voz, no inglês:

| pt-BR | Inglês |
| --- | --- |
| Aprendizados e experimentos em IA | Lessons and experiments in AI |
| Olá, eu sou o Pedro. | Hi, I'm Pedro. |
| Aqui documento meus aprendizados e experimentos sobre Inteligência Artificial. | Here I write down what I learn and test in artificial intelligence. |
| Ideias explicadas do problema ao resultado. | Ideas explained from problem to result. |
| Coisas construídas e funcionando, e onde quebram. | Things built and running, and where they break. |
| Por votos dos leitores. Empate vai para o mais recente. | By reader votes. Ties go to the newest. |
| Nenhum voto ainda. | No votes yet. |
| Esta página foi arrancada do caderno. | This page was torn out of the notebook. |
| O endereço pode ter mudado, ou esta página ainda não foi escrita. O resto do caderno continua aqui. | The address may have changed, or this page hasn't been written yet. The rest of the notebook is still here. |
| Voltar ao início | Back to home |
| estava aqui · nó não encontrado (as notas da ilustração da 404) | was here · node not found |
| Nota de bancada · Cuidado · Resultado | Bench note · Caution · Result |
| Este caderno roda no navegador. Mude os parâmetros e anote o que acontecer. | This notebook runs in your browser and is in Portuguese. Change the parameters and write down what happens. |
| Este caderno roda num servidor com GPU. Para rodar, é preciso uma conta no molab; a GPU se escolhe no painel Compute. | This notebook runs on a GPU server and is in Portuguese. To run it, you need a molab account; pick the GPU in the Compute panel. |
| Toda segunda, 1-1-1. | Every Monday, 1-1-1. |
| conceito de IA, sem enrolação. · experimento prático para tirar do papel. · achado da semana para ampliar o repertório. | AI concept, no fluff. · hands-on experiment to get off the drawing board. · find of the week to widen your toolkit. |
| Quase lá, falta pouco! | Almost there! |
| `11 minutos` (`1 minuto`) · `11 minutos de leitura` | `11 minutes` (`1 minute`) · `11-minute read` |

### Seletor de idioma

**Decisão:** `EN` e `PT`, o código do idioma de destino, sem bandeira: bandeira é país, e o inglês e o português não são de um país só. A forma, o nome acessível e o comportamento estão na SPEC §3 (Elementos comuns).

## 11. Aplicações

| Peça | Fundo | Regras |
| --- | --- | --- |
| **Site** | velino / cianotipia | Acompanha o tema do leitor. |
| **Imagem de link (OG)** 1200×630 | velino + grade | Gerada no build para post sem capa (SPEC RF-16). |
| **Thumbnail YouTube** 16:9 | cianotipia + grade | O tipo (ícone e nome) em tinta no topo, o símbolo, o título grande na display, um mini-diagrama e o rodapé `pk.log · pedroknoll.com` em mono. |
| **Post de rede** 1:1 | pergaminho + grade | Tipo no topo, título, até 3 itens, assinatura e `pedroknoll.com` no rodapé. |
| **Slide** 16:9 | pergaminho + grade | À esquerda, tipo, título, frase e assinatura; à direita, Hipótese / Montagem / Resultado. |
| **Certificado** A4 paisagem | pergaminho + grade | Moldura dupla com cantos de compasso, símbolo, "Certificado de bancada", nome do caderno, nome do participante, assinatura à mão e `pedroknoll.com`. |
| **Caderno físico / adesivo** | cianotipia | Símbolo com nó em latão; adesivo com o texto `pk.log · experimentos em IA ·` em volta. |
| **Avatar** | velino ou cianotipia | Símbolo vetorial; abaixo de 24 px, a versão pixel. |

Nenhuma peça leva fólio ou cor de tipo.

## 12. Favicon

Arquivos em `public/`, sem manifesto PWA.

| Arquivo | Uso |
| --- | --- |
| `favicon.svg` | Principal; muda de cor sozinho no modo escuro do sistema. |
| `favicon.ico` | 16, 32 e 48 px, para navegadores antigos. |
| `favicon-16.png`, `favicon-32.png` | Alternativas em PNG, sem `<link>`. |
| `apple-touch-icon.png` | 180 px, fundo velino. |

```html
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
```

O `sizes="32x32"` no ICO evita que o Chrome o escolha no lugar do SVG.

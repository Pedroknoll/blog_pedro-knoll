// O texto da interface em cada idioma, como o leitor o vê (P5, RNF-04,
// T-193). Fica escrito aqui, e não lido de `src/i18n/`: o teste que lesse o
// dicionário concordaria com o erro dele. A forma vem do pt-BR, e o inglês
// tem de ter as mesmas chaves (`Literals`). Valor que sai de um formatador
// (data, plural, decimal) fica escrito como o resultado para os dados das
// fixtures, sem refazer a regra.

export type Lang = "pt-BR" | "en";

const ptBR = {
  // O `<html lang>` de cada idioma.
  htmlLang: "pt-BR",
  paths: {
    home: "/",
    blog: "/blog/",
    articles: "/artigos/",
    prototypes: "/prototipos/",
    mostVoted: "/mais-votados/",
    startHere: "/comece-aqui/",
    confirmed: "/inscricao-confirmada/",
    rss: "/rss.xml",
    // O `astro preview` só serve a 404 em inglês pelo arquivo (T-189).
    notFound: { path: "/caminho-que-nao-existe/", status: 404 },
    post: (slug: string): string => `/blog/${slug}/`,
    tag: (tag: string): string => `/tags/${tag}/`,
    // O href de um post e o de uma tag, nas listas.
    postPattern: /^\/blog\/[a-z0-9-]+\/$/,
    tagPattern: /^\/tags\/[a-z0-9-]+\/$/,
  },
  skipToContent: "Pular para o conteúdo",
  nav: {
    label: "Principal",
    items: ["Comece aqui", "Artigos", "Protótipos"],
  },
  theme: { label: "Tema", light: "Claro", dark: "Escuro" },
  // O botão da busca, com o atalho, e o campo dela.
  search: {
    button: /^Buscar (⌘K|Ctrl K)$/,
    buttonStart: /^Buscar/,
    placeholder: "Buscar",
    noResults: (term: string): string =>
      `Nenhum resultado encontrado para ${term}`,
  },
  switcher: { text: "EN", name: "EN, English" },
  greeting: {
    heading: "Olá, eu sou o Pedro.",
    lines: ["Olá, eu sou", "o Pedro."],
    intro:
      "Aqui documento meus aprendizados e experimentos sobre Inteligência Artificial.",
    photoAlt: "Foto de Pedro Knoll",
    links: "Links do autor",
  },
  home: {
    recent: "/ RECENTES",
    mostVoted: "/ MAIS VOTADOS",
    prototypes: "/ PROTÓTIPOS",
    ranking: "Ver ranking",
    novo: "NOVO",
  },
  kinds: {
    article: "Artigo",
    prototype: "Protótipo",
    // O rótulo de tipo no item (RF-02).
    pattern: /^(Artigo|Protótipo)$/,
  },
  lists: {
    blog: "Blog",
    articles: "Artigos",
    prototypes: "Protótipos",
    mostVoted: "Mais votados",
    label: "/ LISTAGEM",
    ranking: "/ RANKING",
    intros: {
      articles: "Ideias explicadas do problema ao resultado.",
      prototypes: "Coisas construídas e funcionando, e onde quebram.",
      mostVoted: "Por votos dos leitores. Empate vai para o mais recente.",
    },
    // Palavra da linha de desempate, que não aparece nas outras listas.
    tie: "Empate",
    orderBy: "Ordenar por",
    orders: ["Mais recentes", "Mais antigos", "Mais votados"],
    filterBy: "Filtrar por",
    allTags: "Todas as tags",
    rankingNeedsJs: "O ranking precisa de JavaScript.",
    noVotes: "Nenhum voto ainda.",
    // `3 de 5 artigos`: a palavra entre o mostrado e o total.
    of: "de",
    nouns: {
      post: { one: "post", many: "posts" },
      article: { one: "artigo", many: "artigos" },
      prototype: { one: "protótipo", many: "protótipos" },
    },
    // O link da faixa da home para a lista inteira.
    only: "O único",
    all: "Todos os",
  },
  // `02.out.2026` (RF-04).
  months: [
    "jan",
    "fev",
    "mar",
    "abr",
    "mai",
    "jun",
    "jul",
    "ago",
    "set",
    "out",
    "nov",
    "dez",
  ],
  reading: {
    // O texto à vista (`3 minutos`), o sufixo do leitor de tela e o `title`.
    shown: /^(1 minuto|(?:[02-9]|\d{2,}) minutos)$/,
    shownStart: /^\s*\d+ minutos?/,
    suffix: " de leitura",
    full: /^\s*(1 minuto|\d+ minutos) de leitura\s*$/,
    title: /^(1 minuto|\d+ minutos) de leitura$/,
    // O `title` a partir do texto à vista.
    titleOf: (shown: string): string => `${shown} de leitura`,
  },
  votes: {
    one: "voto",
    many: "votos",
    // O botão leva a contagem no nome (`Votar 7 votos`).
    button: /^Votar/,
    idle: "Votar",
    done: "Votado",
    needsJs: "O voto precisa de JavaScript.",
  },
  post: {
    toc: "Neste artigo",
    tocLabel: "/ NESTE ARTIGO",
    related: "/ POSTS RELACIONADOS",
    comments: "/ COMENTÁRIOS",
    commentsFrame: "Comentários",
    commentsNoScript: "Os comentários precisam de JavaScript.",
    giscusWidget: "/pt/widget",
    share: "Compartilhar",
    shareLinks: ["X.com", "LinkedIn", "E-mail"],
    copyLink: {
      idle: "Copiar link",
      done: "Copiado",
      doneName: "Link copiado",
    },
    copyCode: {
      idle: "Copiar",
      idleName: "Copiar código",
      done: "Copiado",
      doneName: "Código copiado",
    },
    notebook: { open: "Abrir no marimo", openGpu: "Abrir com GPU" },
  },
  appendix: {
    region: "Apêndice",
    heading: "Citações",
    citationsId: "citacoes",
    id: (letter: string): string => `apendice-${letter}`,
    citation: (n: number): string => `Citação ${n}`,
    and: " e ",
  },
  callout: { note: "Nota de bancada", caution: "Cuidado", result: "Resultado" },
  figure: {
    label: (n: number): string => `Figura ${n}`,
    data: "Ver dados",
  },
  newsletter: {
    action: "https://app.kit.com/forms/10260766/subscriptions",
    title: "Toda segunda, 1-1-1.",
    button: "Assinar grátis",
    email: "E-mail",
    items: [
      "conceito de IA, sem enrolação.",
      "experimento prático para tirar do papel.",
      "achado da semana para ampliar o repertório.",
    ],
    placeholder: "Seu melhor e-mail",
    // Mensagem que ocupa o card depois do envio em segundo plano (T-138).
    successTitle: "Quase lá, falta pouco!",
    successIntro: "Acabamos de enviar um e-mail de confirmação para você.",
    successSteps: [
      "Abra a sua caixa de entrada.",
      "Clique em Confirmar inscrição.",
      "Aproveite a surpresa que deixamos por lá!",
    ],
    successNote: "(Não achou? Dê uma olhada no spam ou na aba Promoções).",
  },
  // Inscrição confirmada (RF-24, T-116).
  confirmed: {
    title: "Inscrição confirmada",
    heading: "Inscrição confirmada.",
    intro:
      "Pronto, seu e-mail está confirmado. O próximo post chega na sua caixa de entrada assim que sair. Enquanto isso, dá para começar por aqui:",
    links: [
      ["Comece aqui", "/comece-aqui/"],
      ["Artigos", "/artigos/"],
    ] as [string, string][],
  },
  startHere: "Comece aqui",
  notFound: {
    title: "Página não encontrada",
    heading: "Esta página foi arrancada do caderno.",
    intro:
      "O endereço pode ter mudado, ou esta página ainda não foi escrita. O resto do caderno continua aqui.",
    back: "Voltar ao início",
    // Os textos da ilustração, na ordem do SVG: as cotas e as notas (BRAND §3).
    figure: ["148 mm", "210 mm", "estava aqui", "nó não encontrado"],
  },
  viz: {
    staticTitle: "Grade 5 por 5, estática",
    staticSummary: "Grade de 5 por 5 células com a primeira em destaque.",
    explorableTitle: "Grade 5 por 5, explorável",
    explorableSummary:
      "Grade de 5 por 5 células; Anterior e Próximo movem o destaque.",
    previous: "Anterior",
    next: "Próximo",
    cellIdle: "Célula 1 de 25",
  },
  figures: {
    matrixVector: {
      title: "Matriz 4 por 4 que vira um vetor de 4",
      summary:
        "Uma matriz de 4 por 4 células, uma seta e um vetor coluna de 4 células, com a cota [4].",
      caption: "Uma matriz 4 × 4 vira um vetor de 4 elementos.",
      columns: ["Elemento", "Formato"],
      rows: [
        ["Matriz", "4 × 4"],
        ["Vetor", "4"],
      ],
    },
    tensor: {
      title: "Tensor 3 por 4 por 4",
      summary:
        "Três camadas de 4 por 4 células empilhadas, com a cota [3, 4, 4].",
      caption:
        "Um tensor de formato [3, 4, 4]: três matrizes 4 × 4 empilhadas.",
      columns: ["Eixo", "Tamanho"],
      rows: [
        ["camadas", "3"],
        ["linhas", "4"],
        ["colunas", "4"],
      ],
    },
    step: {
      title: "Matriz 4 por 4 em três passos",
      summary:
        "Matriz de 4 por 4 células; Anterior e Próximo movem o destaque.",
      caption: "Três passos movem o destaque numa matriz 4 × 4.",
      columns: ["Passo", "Descrição"],
      labels: [
        "O destaque começa na primeira casa.",
        "O destaque anda uma coluna.",
        "O destaque desce uma linha.",
      ],
      live: (n: number, total: number, label: string): string =>
        `Passo ${n} de ${total}: ${label}`,
    },
    heat: {
      title: "Atenção dos cinco tokens",
      summary:
        "Mapa de atenção de 5 por 5; a consulta escolhe a linha contornada.",
      caption:
        "A consulta escolhe a linha; o maior peso de cada linha está no texto ao vivo.",
      queryLabel: "Consulta",
      columns: ["Consulta", "o", "gato", "subiu", "no", "telhado"],
      rows: [
        ["o", "0,251", "0,173", "0,162", "0,236", "0,178"],
        ["gato", "0,148", "0,252", "0,244", "0,141", "0,215"],
        ["subiu", "0,132", "0,233", "0,268", "0,138", "0,228"],
        ["no", "0,240", "0,168", "0,173", "0,237", "0,182"],
        ["telhado", "0,142", "0,200", "0,222", "0,143", "0,293"],
      ],
      liveFirst: "Consulta: o · maior peso: o (0,251)",
      liveSecond: "Consulta: gato · maior peso: gato (0,252)",
    },
  },
};

export type Literals = typeof ptBR;

const en: Literals = {
  htmlLang: "en",
  paths: {
    home: "/en/",
    blog: "/en/blog/",
    articles: "/en/articles/",
    prototypes: "/en/prototypes/",
    mostVoted: "/en/most-voted/",
    startHere: "/en/start-here/",
    confirmed: "/en/subscription-confirmed/",
    rss: "/en/rss.xml",
    notFound: { path: "/en/404.html", status: 200 },
    post: (slug: string): string => `/en/blog/${slug}/`,
    tag: (tag: string): string => `/en/tags/${tag}/`,
    postPattern: /^\/en\/blog\/[a-z0-9-]+\/$/,
    tagPattern: /^\/en\/tags\/[a-z0-9-]+\/$/,
  },
  skipToContent: "Skip to content",
  nav: {
    label: "Main",
    items: ["Start here", "Articles", "Prototypes"],
  },
  theme: { label: "Theme", light: "Light", dark: "Dark" },
  search: {
    button: /^Search (⌘K|Ctrl K)$/,
    buttonStart: /^Search/,
    placeholder: "Search",
    noResults: (term: string): string => `No results for ${term}`,
  },
  switcher: { text: "PT", name: "PT, Português" },
  greeting: {
    heading: "Hi, I'm Pedro.",
    lines: ["Hi, I'm", "Pedro."],
    intro:
      "Here I write down what I learn and test in artificial intelligence.",
    photoAlt: "Photo of Pedro Knoll",
    links: "Author links",
  },
  home: {
    recent: "/ RECENT",
    mostVoted: "/ MOST VOTED",
    prototypes: "/ PROTOTYPES",
    ranking: "See ranking",
    novo: "NEW",
  },
  kinds: {
    article: "Article",
    prototype: "Prototype",
    pattern: /^(Article|Prototype)$/,
  },
  lists: {
    blog: "Blog",
    articles: "Articles",
    prototypes: "Prototypes",
    mostVoted: "Most voted",
    label: "/ LISTING",
    ranking: "/ RANKING",
    intros: {
      articles: "Ideas explained from problem to result.",
      prototypes: "Things built and running, and where they break.",
      mostVoted: "By reader votes. Ties go to the newest.",
    },
    tie: "Ties",
    orderBy: "Sort by",
    orders: ["Newest", "Oldest", "Most voted"],
    filterBy: "Filter by",
    allTags: "All tags",
    rankingNeedsJs: "The ranking needs JavaScript.",
    noVotes: "No votes yet.",
    of: "of",
    nouns: {
      post: { one: "post", many: "posts" },
      article: { one: "article", many: "articles" },
      prototype: { one: "prototype", many: "prototypes" },
    },
    only: "The only",
    all: "All",
  },
  months: [
    "jan",
    "feb",
    "mar",
    "apr",
    "may",
    "jun",
    "jul",
    "aug",
    "sep",
    "oct",
    "nov",
    "dec",
  ],
  reading: {
    shown: /^(1 minute|(?:[02-9]|\d{2,}) minutes)$/,
    shownStart: /^\s*\d+ minutes?/,
    suffix: " of reading",
    full: /^\s*(1 minute|\d+ minutes) of reading\s*$/,
    // Em inglês, o `title` não repete o texto à vista (`3-minute read`).
    title: /^\d+-minute read$/,
    titleOf: (shown: string): string => `${shown.split(" ")[0]}-minute read`,
  },
  votes: {
    one: "vote",
    many: "votes",
    // "Vote" sem casar com "Voted".
    button: /^Vote(?!d)/,
    idle: "Vote",
    done: "Voted",
    needsJs: "Voting needs JavaScript.",
  },
  post: {
    toc: "In this article",
    tocLabel: "/ IN THIS ARTICLE",
    related: "/ RELATED POSTS",
    comments: "/ COMMENTS",
    commentsFrame: "Comments",
    commentsNoScript: "Comments need JavaScript.",
    giscusWidget: "/en/widget",
    share: "Share",
    shareLinks: ["X.com", "LinkedIn", "Email"],
    copyLink: { idle: "Copy link", done: "Copied", doneName: "Link copied" },
    copyCode: {
      idle: "Copy",
      idleName: "Copy code",
      done: "Copied",
      doneName: "Code copied",
    },
    notebook: { open: "Open in marimo", openGpu: "Open with GPU" },
  },
  appendix: {
    region: "Appendix",
    heading: "Citations",
    citationsId: "citations",
    id: (letter: string): string => `appendix-${letter}`,
    citation: (n: number): string => `Citation ${n}`,
    and: " and ",
  },
  callout: { note: "Bench note", caution: "Caution", result: "Result" },
  figure: {
    label: (n: number): string => `Figure ${n}`,
    data: "View data",
  },
  newsletter: {
    action: "https://app.kit.com/forms/10304455/subscriptions",
    title: "Every Monday, 1-1-1.",
    button: "Subscribe for free",
    email: "Email",
    items: [
      "AI concept, no fluff.",
      "hands-on experiment to get off the drawing board.",
      "find of the week to widen your toolkit.",
    ],
    placeholder: "Your best email",
    successTitle: "Almost there!",
    successIntro: "We just sent you a confirmation email.",
    successSteps: [
      "Open your inbox.",
      "Click Confirm subscription.",
      "Enjoy the surprise we left for you there!",
    ],
    successNote: "(Can't find it? Check your spam or the Promotions tab.)",
  },
  confirmed: {
    title: "Subscription confirmed",
    heading: "Subscription confirmed.",
    intro:
      "Done, your email is confirmed. The next post lands in your inbox as soon as it's out. In the meantime, here's a good place to start:",
    links: [
      ["Start here", "/en/start-here/"],
      ["Articles", "/en/articles/"],
    ],
  },
  startHere: "Start here",
  notFound: {
    title: "Page not found",
    heading: "This page was torn out of the notebook.",
    intro:
      "The address may have changed, or this page hasn't been written yet. The rest of the notebook is still here.",
    back: "Back to home",
    figure: ["148 mm", "210 mm", "was here", "node not found"],
  },
  viz: {
    staticTitle: "5 by 5 grid, static",
    staticSummary: "A grid of 5 by 5 cells with the first one highlighted.",
    explorableTitle: "5 by 5 grid, explorable",
    explorableSummary:
      "A grid of 5 by 5 cells; Previous and Next move the highlight.",
    previous: "Previous",
    next: "Next",
    cellIdle: "Cell 1 of 25",
  },
  figures: {
    matrixVector: {
      title: "A 4 by 4 matrix that becomes a vector of 4",
      summary:
        "A matrix of 4 by 4 cells, an arrow and a column vector of 4 cells, with the dimension [4].",
      caption: "A 4 × 4 matrix becomes a vector of 4 elements.",
      columns: ["Element", "Shape"],
      rows: [
        ["Matrix", "4 × 4"],
        ["Vector", "4"],
      ],
    },
    tensor: {
      title: "A 3 by 4 by 4 tensor",
      summary:
        "Three stacked layers of 4 by 4 cells, with the dimension [3, 4, 4].",
      caption: "A tensor of shape [3, 4, 4]: three stacked 4 × 4 matrices.",
      columns: ["Axis", "Size"],
      rows: [
        ["layers", "3"],
        ["rows", "4"],
        ["columns", "4"],
      ],
    },
    step: {
      title: "A 4 by 4 matrix in three steps",
      summary:
        "A matrix of 4 by 4 cells; Previous and Next move the highlight.",
      caption: "Three steps move the highlight in a 4 × 4 matrix.",
      columns: ["Step", "Description"],
      labels: [
        "The highlight starts at the first cell.",
        "The highlight moves one column.",
        "The highlight moves down one row.",
      ],
      live: (n: number, total: number, label: string): string =>
        `Step ${n} of ${total}: ${label}`,
    },
    heat: {
      title: "Attention of the five tokens",
      summary: "A 5 by 5 attention map; the query picks the outlined row.",
      caption:
        "The query picks the row; the largest weight in each row is in the live text.",
      queryLabel: "Query",
      columns: ["Query", "o", "gato", "subiu", "no", "telhado"],
      rows: [
        ["o", "0.251", "0.173", "0.162", "0.236", "0.178"],
        ["gato", "0.148", "0.252", "0.244", "0.141", "0.215"],
        ["subiu", "0.132", "0.233", "0.268", "0.138", "0.228"],
        ["no", "0.240", "0.168", "0.173", "0.237", "0.182"],
        ["telhado", "0.142", "0.200", "0.222", "0.143", "0.293"],
      ],
      liveFirst: "Query: o · highest weight: o (0.251)",
      liveSecond: "Query: gato · highest weight: gato (0.252)",
    },
  },
};

export const literals: Record<Lang, Literals> = { "pt-BR": ptBR, en };

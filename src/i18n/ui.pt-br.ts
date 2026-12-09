// O texto da interface que só sai no build (páginas, componentes `.astro`,
// SEO e pipeline de Markdown). O que também roda no navegador fica no
// `common.pt-br.ts`. A Comece aqui e a inscrição confirmada guardam o texto
// na própria página (RF-14, RF-24).

type Noun = { one: string; many: string };

type KindText = {
  // O rótulo do post (singular), o do menu e da página da lista (plural), a
  // linha abaixo do h1 da lista (RF-02) e o substantivo das contagens.
  label: string;
  plural: string;
  intro: string;
  noun: Noun;
};

export const uiPtBr = {
  skipToContent: "Pular para o conteúdo",
  // O nome do idioma no seletor, que o lê do dicionário do destino (SPEC §3).
  language: { code: "PT", name: "Português" },
  // A descrição da home e do RSS.
  bio: "Aprendizados e experimentos em IA",
  nav: { label: "Principal", startHere: "Comece aqui" },
  theme: { label: "Tema", light: "Claro", dark: "Escuro" },
  searchPlaceholder: "Buscar",
  tags: "Tags",
  greeting: {
    photoAlt: "Foto de Pedro Knoll",
    hello: "Olá, eu sou",
    article: "o",
    intro:
      "Aqui documento meus aprendizados e experimentos sobre Inteligência Artificial.",
    links: "Links do autor",
  },
  home: {
    recent: "/ RECENTES",
    topVoted: "/ MAIS VOTADOS",
    prototypes: "/ PROTÓTIPOS",
    ranking: "Ver ranking",
  },
  kinds: {
    article: {
      label: "Artigo",
      plural: "Artigos",
      intro: "Ideias explicadas do problema ao resultado.",
      noun: { one: "artigo", many: "artigos" },
    } as KindText,
    prototype: {
      label: "Protótipo",
      plural: "Protótipos",
      intro: "Coisas construídas e funcionando, e onde quebram.",
      noun: { one: "protótipo", many: "protótipos" },
    } as KindText,
  },
  postNoun: { one: "post", many: "posts" } as Noun,
  pages: {
    kindDescription: (heading: string): string => `${heading} publicados.`,
    blog: { heading: "Blog", description: "Todos os posts." },
    topVoted: {
      heading: "Mais votados",
      description: "Posts com pelo menos um voto.",
      intro: "Por votos dos leitores. Empate vai para o mais recente.",
    },
    tag: {
      heading: (tag: string): string => `Tag: ${tag}`,
      description: (tag: string): string => `Posts com a tag ${tag}.`,
    },
    notFound: {
      title: "Página não encontrada",
      heading: "Esta página foi arrancada do caderno.",
      text: "O endereço pode ter mudado, ou esta página ainda não foi escrita. O resto do caderno continua aqui.",
      back: "Voltar ao início",
    },
  },
  list: {
    label: "/ LISTAGEM",
    ranking: "/ RANKING",
    posts: "Posts",
    orderBy: "Ordenar por",
    orders: {
      newest: "Mais recentes",
      oldest: "Mais antigos",
      voted: "Mais votados",
    },
    filterBy: "Filtrar por",
    allTags: "Todas as tags",
    rankingNeedsJs: "O ranking precisa de JavaScript.",
    empty: "Nada publicado aqui ainda.",
    readingList: "Leituras",
    external: " (site externo)",
  },
  post: {
    toc: "Neste artigo",
    tocLabel: "/ NESTE ARTIGO",
    related: "/ POSTS RELACIONADOS",
    comments: "/ COMENTÁRIOS",
    commentsNoScript:
      "Os comentários precisam de JavaScript. Você também pode comentar no",
    share: "Compartilhar",
    shareEmail: "E-mail",
    voteNeedsJs: "O voto precisa de JavaScript.",
  },
  // Os ids do apêndice e das citações mudam com o idioma (RF-04); o
  // `cit-<chave>` não.
  appendix: {
    region: "Apêndice",
    label: (letter: string): string => `Apêndice ${letter}`,
    id: (letter: string): string => `apendice-${letter}`,
    citations: "Citações",
    citationsId: "citacoes",
    citation: (n: number): string => `Citação ${n}`,
    and: " e ",
    // `article` é "Textos" para não colidir com o tipo de post "Artigo".
    types: {
      model: "Modelos",
      dataset: "Datasets",
      paper: "Papers",
      article: "Textos",
      course: "Cursos",
      video: "Vídeos",
    },
  },
  newsletter: {
    label: "/ NEWSLETTER",
    heading: "Toda segunda, 1-1-1.",
    items: [
      "conceito de IA, sem enrolação.",
      "experimento prático para tirar do papel.",
      "achado da semana para ampliar o repertório.",
    ],
    email: "E-mail",
    placeholder: "Seu melhor e-mail",
    submit: "Assinar grátis",
    success: {
      heading: "Quase lá, falta pouco!",
      sent: "Acabamos de enviar um e-mail de confirmação para você.",
      open: "Abra a sua caixa de entrada.",
      clickBefore: "Clique em",
      confirm: "Confirmar inscrição",
      enjoy: "Aproveite a surpresa que deixamos por lá!",
      spam: "(Não achou? Dê uma olhada no spam ou na aba Promoções).",
    },
  },
  callout: {
    note: "Nota de bancada",
    caution: "Cuidado",
    result: "Resultado",
  },
  notebook: {
    gpu: "Este caderno roda num servidor com GPU. Para rodar, é preciso uma conta no molab; a GPU se escolhe no painel Compute.",
    browser:
      "Este caderno roda no navegador. Mude os parâmetros e anote o que acontecer.",
    openGpu: "Abrir com GPU",
    open: "Abrir no marimo",
  },
  figure: { label: "Figura", data: "Ver dados" },
};

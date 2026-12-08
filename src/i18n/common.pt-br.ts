// O texto da interface que também roda no navegador (scripts dos
// componentes e ilhas do `viz/`). Fica fora do `ui.pt-br.ts` para o JS das
// páginas levar só isto (`pnpm check:js`).

type Copy = { text: string; label: string };

const minutes = (n: number): string => `${n} ${n === 1 ? "minuto" : "minutos"}`;

export const commonPtBr = {
  // `21.out.2026` (RF-04): a lista fixa, sem `Intl`.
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
  minutes,
  // "de leitura" vai só no `title` e no texto para leitor de tela. Recebe o
  // número, porque o inglês muda a forma (`11-minute read`).
  reading: (n: number): string => `${minutes(n)} de leitura`,
  readingSuffix: " de leitura",
  novo: "NOVO",
  voteWord: (n: number): string => (n === 1 ? "voto" : "votos"),
  vote: { idle: "Votar", done: "Votado" },
  noVotes: "Nenhum voto ainda.",
  // A contagem das listas: o plural segue o total.
  count: (shown: number, total: number, word: string): string =>
    shown === total ? `${total} ${word}` : `${shown} de ${total} ${word}`,
  allLink: (total: number, noun: { one: string; many: string }): string =>
    total === 1 ? `O único ${noun.one}` : `Todos os ${total} ${noun.many}`,
  search: (shortcut: string): string => `Buscar ${shortcut}`,
  copyCode: {
    idle: { text: "Copiar", label: "Copiar código" } as Copy,
    done: { text: "Copiado", label: "Código copiado" } as Copy,
  },
  // Na tela, só Copiado: Link copiado quebrava a linha dos links na lateral.
  // O nome acessível e o aviso dizem o que foi copiado.
  copyLink: {
    idle: { text: "Copiar link", label: "Copiar link" } as Copy,
    done: { text: "Copiado", label: "Link copiado" } as Copy,
  },
  commentsFrame: "Comentários",
  stepper: {
    previous: "Anterior",
    next: "Próximo",
    step: (n: number, total: number, label: string): string =>
      `Passo ${n} de ${total}: ${label}`,
    columns: ["Passo", "Descrição"],
    cell: (n: number, total: number): string => `Célula ${n} de ${total}`,
  },
  heatmap: {
    query: "Consulta",
    queryText: (token: string, peak: string, weight: string): string =>
      `Consulta: ${token} · maior peso: ${peak} (${weight})`,
    decimal: ",",
  },
};

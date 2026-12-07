// Classes que mais de um componente usa, escritas uma vez (SPEC §3: Elementos comuns,
// RF-04, RF-14 e RF-23).

// Itens da home (T-125) e das listas inteiras (T-131, RF-02): o hover pinta a
// linha de `sheet` e o título vai para `accent`; a data e o tempo passam de
// lápis a grafite sobre o `sheet` (BRAND §4: lápis não é texto pequeno sobre
// folha). O `ExternalItem` usa o mesmo item de Recentes.
export const homeTitleClass =
  "font-display text-[1.25rem] leading-[1.2] font-semibold text-balance text-ink not-italic sm:text-[1.625rem]";
export const homeLinkClass =
  "text-ink no-underline group-hover:text-accent group-focus-within:text-accent active:text-accent after:absolute after:inset-0";
export const homeItemClass =
  "group relative -mx-3 px-3 hover:bg-sheet focus-within:bg-sheet motion-safe:transition-colors";
export const homeMetaClass =
  "font-mono text-xs text-pencil group-hover:text-muted group-focus-within:text-muted";
// A grade do item de Recentes: data, título e, à direita, o tempo.
export const recentGridClass =
  "grid gap-y-2 py-5 sm:grid-cols-[6.5rem_minmax(0,1fr)_auto] sm:items-center sm:gap-x-8 sm:gap-y-0 sm:py-8";

// Rótulos do post: mono maiúsculo sobre um filete em tinta. A cor do texto
// fica com quem usa: tinta nos relacionados e nos comentários, grafite no
// apêndice.
const postLabelBase =
  "border-ink pb-2 font-mono font-normal uppercase tracking-widest";

// Rótulo de seção (`/ POSTS RELACIONADOS`, `/ COMENTÁRIOS`): 12 px sobre filete
// de 1 px; abaixo de `sm`, 15 px e filete de 2 px, como o `SectionHeader` da
// home e da `/ LISTAGEM` (SPEC §3, RF-18 e RF-19).
export const sectionLabelClass = `${postLabelBase} border-b-2 text-[15px] sm:border-b sm:text-xs`;

// Rótulo do apêndice (`/ APÊNDICE A`, `/ CITAÇÕES`): 12 px sobre filete de
// 1 px em toda largura; fora da lista dos rótulos de seção (SPEC RF-04).
export const appendixLabelClass = `${postLabelBase} border-b text-xs`;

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

// Rótulo de seção do post (`/ COMENTÁRIOS`, `/ POSTS RELACIONADOS`, os do
// apêndice): mono 12 px maiúsculo sobre um filete de 1 px em tinta. A cor do
// texto fica com quem usa: tinta nos relacionados e nos comentários, grafite
// no apêndice (SPEC RF-04, RF-18 e RF-19).
export const postLabelClass =
  "border-b border-ink pb-2 font-mono text-xs font-normal uppercase tracking-widest";

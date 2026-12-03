// Parâmetros de busca das listas (`?tag=`, `?ordem=`, T-131, T-133). O
// `URLSearchParams` já ignora o `?` inicial.

// O valor de `key`, só se for um dos permitidos; senão, `null`.
export function paramFrom(
  search: string,
  key: string,
  allowed: readonly string[],
): string | null {
  const value = new URLSearchParams(search).get(key);
  if (!value || !allowed.includes(value)) return null;
  return value;
}

// Grava `key` (ou o tira, com `null`) e mantém os outros parâmetros.
export function withParam(
  search: string,
  key: string,
  value: string | null,
): string {
  const next = new URLSearchParams(search);
  if (value === null) next.delete(key);
  else next.set(key, value);
  const text = next.toString();
  return text === "" ? "" : `?${text}`;
}

// Troca a busca da URL sem nova entrada no histórico, só quando ela muda.
export function replaceSearch(search: string): void {
  const next = `${location.pathname}${search}`;
  if (`${location.pathname}${location.search}` !== next) {
    history.replaceState(null, "", next);
  }
}

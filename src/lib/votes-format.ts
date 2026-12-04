// O texto dos votos de um item, sem DOM: o número, a palavra no plural certo
// e se o contador fica escondido (nas listas, só com 1 ou mais, RF-02).

export type VoteDisplay = { value: string; word: string; hidden: boolean };

export function voteWord(count: number): "voto" | "votos" {
  return count === 1 ? "voto" : "votos";
}

export function voteDisplay(count: number): VoteDisplay {
  return { value: String(count), word: voteWord(count), hidden: count < 1 };
}

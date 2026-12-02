export type VoteMap = Record<string, number>;

// Um GET por página, dividido por todos os scripts que leem os votos.
let pending: Promise<VoteMap | null> | undefined;

function finiteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function readVotes(body: unknown): VoteMap | null {
  if (!body || typeof body !== "object") return null;
  const votes = (body as { votes?: unknown }).votes;
  if (!votes || typeof votes !== "object" || Array.isArray(votes)) return null;
  const map: VoteMap = {};
  for (const [slug, value] of Object.entries(votes)) {
    const count = finiteNumber(value);
    if (count !== null) map[slug] = count;
  }
  return map;
}

function readVoteCount(body: unknown): number | null {
  if (!body || typeof body !== "object") return null;
  return finiteNumber((body as { votes?: unknown }).votes);
}

export function loadVotes(): Promise<VoteMap | null> {
  pending ??= fetch("/api/votes")
    .then(async (response) => {
      if (!response.ok) return null;
      return readVotes(await response.json());
    })
    .catch(() => null);
  return pending;
}

// O POST do voto; devolve o total novo do post ou rejeita.
export async function sendVote(slug: string): Promise<number> {
  const response = await fetch("/api/votes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug }),
  });
  if (!response.ok) throw new Error("vote");
  const value = readVoteCount(await response.json());
  if (value === null) throw new Error("vote");
  return value;
}

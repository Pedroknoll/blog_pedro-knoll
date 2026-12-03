const DAILY_VOTE_CAP = 20;
const MAX_BODY_BYTES = 1024;
const LIST_TOTALS = "SELECT slug, n FROM vote_totals";
const SLUG_TOTAL = "SELECT n FROM vote_totals WHERE slug = ?";
const COUNT_DAY =
  "SELECT COUNT(*) AS n FROM votes WHERE net_hash = ? AND day = ?";
const INSERT_VOTE =
  "INSERT OR IGNORE INTO votes (ip_hash, slug, day, net_hash) VALUES (?, ?, ?, ?)";
const ADD_TO_TOTAL =
  "INSERT INTO vote_totals (slug, n) VALUES (?, 1) ON CONFLICT (slug) DO UPDATE SET n = n + 1";

const API_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "strict-transport-security": "max-age=63072000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
  "x-robots-tag": "noindex",
  "cache-control": "no-store",
};

type VoteBound = {
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
};

type VoteDb = {
  prepare(sql: string): {
    bind(...params: string[]): VoteBound;
  };
};

export type VoteEnv = {
  DB: VoteDb;
  ASSETS: { fetch(input: Request | string): Promise<Response> };
  VOTE_IP_SALT?: string;
  VOTES_WRITE?: string;
};

export type IpKeys = {
  /** Quem vota: o IPv4 inteiro ou o prefixo /64 do IPv6. */
  vote: string;
  /** A rede do teto diário: o IPv4 inteiro ou o prefixo /48 do IPv6. */
  net: string;
};

export function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: API_HEADERS,
  });
}

export function ipKeys(ip: string): IpKeys {
  const text = ip.trim().toLowerCase();
  if (!text.includes(":")) {
    const ipv4 = canonicalIpv4(text);
    return { vote: ipv4, net: ipv4 };
  }
  const groups = ipv6Groups(text);
  const mapped =
    groups.slice(0, 5).every((group) => group === 0) && groups[5] === 0xffff;
  if (mapped) {
    const high = groups[6] ?? 0;
    const low = groups[7] ?? 0;
    const ipv4 = [high >> 8, high & 255, low >> 8, low & 255].join(".");
    return { vote: ipv4, net: ipv4 };
  }
  const hex = groups.map((group) => group.toString(16));
  return { vote: hex.slice(0, 4).join(":"), net: hex.slice(0, 3).join(":") };
}

export async function hashIp(salt: string, key: string): Promise<string> {
  const encoder = new TextEncoder();
  const secret = await crypto.subtle.importKey(
    "raw",
    encoder.encode(salt),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = await crypto.subtle.sign("HMAC", secret, encoder.encode(key));
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function canWrite(input: {
  hostname: string;
  host: string;
  origin: string | null;
  votesWrite?: string;
}): boolean {
  const hostname = input.hostname.toLowerCase();
  if (input.votesWrite === "local") {
    const local = hostname === "localhost" || hostname === "127.0.0.1";
    if (local && input.origin === `http://${input.host}`) return true;
    // O `wrangler dev` com custom domain reescreve o pedido de 127.0.0.1
    // para pedroknoll.com e a Origin para http://pedroknoll.com.
    return (
      hostname === "pedroknoll.com" && input.origin === "http://pedroknoll.com"
    );
  }
  if (input.votesWrite === "preview") {
    // Só o Worker blog-preview tem esta var, e ele grava no D1 dele.
    return (
      hostname.endsWith(".workers.dev") &&
      input.origin === `https://${input.host}`
    );
  }
  return (
    hostname === "pedroknoll.com" && input.origin === "https://pedroknoll.com"
  );
}

export function isJsonContentType(value: string | null): boolean {
  if (!value) return false;
  return value.split(";")[0]?.trim().toLowerCase() === "application/json";
}

export function isSlug(slug: string): boolean {
  return /^[a-z0-9-]+$/.test(slug);
}

export async function handleVotes(
  request: Request,
  env: VoteEnv,
  now: Date = new Date(),
): Promise<Response> {
  if (request.method === "GET") return listVotes(request, env);
  if (request.method !== "POST") return jsonResponse({ error: "method" }, 405);
  const slug = await votableSlug(request, env);
  if (slug instanceof Response) return slug;
  return recordVote(request, env, slug, now);
}

// O slug de um POST que pode votar, ou a resposta que o recusa: a origem
// (403), o tipo do corpo (415), o corpo e o catálogo (400 e 500).
async function votableSlug(
  request: Request,
  env: VoteEnv,
): Promise<string | Response> {
  const url = new URL(request.url);
  if (
    !canWrite({
      hostname: url.hostname,
      host: url.host,
      origin: request.headers.get("origin"),
      votesWrite: env.VOTES_WRITE,
    })
  ) {
    return jsonResponse({ error: "forbidden" }, 403);
  }
  if (!isJsonContentType(request.headers.get("content-type"))) {
    return jsonResponse({ error: "unsupported_media" }, 415);
  }

  const text = await readBody(request);
  const slug = text === null ? null : slugOf(parseJson(text));
  if (!slug) return jsonResponse({ error: "bad_request" }, 400);

  const catalog = await readCatalog(env, request);
  if (!catalog) return jsonResponse({ error: "unavailable" }, 500);
  if (!catalog.includes(slug))
    return jsonResponse({ error: "bad_request" }, 400);
  return slug;
}

// Grava o voto do IP, com o teto diário da rede (429), e devolve o total.
async function recordVote(
  request: Request,
  env: VoteEnv,
  slug: string,
  now: Date,
): Promise<Response> {
  const keys = keysOf(request.headers.get("cf-connecting-ip"));
  if (!keys) return jsonResponse({ error: "bad_request" }, 400);
  const salt = env.VOTE_IP_SALT;
  if (!salt) return jsonResponse({ error: "unavailable" }, 500);

  const day = now.toISOString().slice(0, 10);
  const voteHash = await hashIp(salt, keys.vote);
  const netHash =
    keys.net === keys.vote ? voteHash : await hashIp(salt, keys.net);
  const used = await env.DB.prepare(COUNT_DAY)
    .bind(netHash, day)
    .first<{ n: number }>();
  if (Number(used?.n ?? 0) >= DAILY_VOTE_CAP) {
    return jsonResponse({ error: "too_many" }, 429);
  }

  const inserted = await env.DB.prepare(INSERT_VOTE)
    .bind(voteHash, slug, day, netHash)
    .run();
  if (inserted.meta.changes > 0) {
    await env.DB.prepare(ADD_TO_TOTAL).bind(slug).run();
  }
  const total = await env.DB.prepare(SLUG_TOTAL)
    .bind(slug)
    .first<{ n: number }>();
  return jsonResponse({ slug, votes: Number(total?.n ?? 0) }, 200);
}

async function listVotes(request: Request, env: VoteEnv): Promise<Response> {
  const catalog = await readCatalog(env, request);
  if (!catalog) return jsonResponse({ error: "unavailable" }, 500);
  const { results } = await env.DB.prepare(LIST_TOTALS)
    .bind()
    .all<{ slug: string; n: number }>();
  const totals = new Map(results.map((row) => [row.slug, Number(row.n)]));
  const votes: Record<string, number> = {};
  for (const slug of catalog) votes[slug] = totals.get(slug) ?? 0;
  return jsonResponse({ votes }, 200);
}

// Recusa sem ler quando o Content-Length falta ou passa do teto, e para de
// ler quando o corpo passa do que o header declarou.
async function readBody(request: Request): Promise<string | null> {
  const header = request.headers.get("content-length");
  if (header === null || !/^\d+$/.test(header)) return null;
  const declared = Number(header);
  if (declared > MAX_BODY_BYTES) return null;
  if (!request.body) return declared === 0 ? "" : null;

  const reader = request.body.getReader();
  const bytes = new Uint8Array(declared);
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (size + value.byteLength > declared) {
      await reader.cancel();
      return null;
    }
    bytes.set(value, size);
    size += value.byteLength;
  }
  if (size !== declared) return null;
  return new TextDecoder().decode(bytes);
}

function keysOf(ip: string | null): IpKeys | null {
  if (!ip) return null;
  try {
    return ipKeys(ip);
  } catch {
    return null;
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function slugOf(body: unknown): string | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const slug = (body as { slug?: unknown }).slug;
  if (typeof slug !== "string" || !isSlug(slug)) return null;
  return slug;
}

async function readCatalog(
  env: VoteEnv,
  request: Request,
): Promise<string[] | null> {
  const response = await env.ASSETS.fetch(
    new Request(new URL("/api/catalogo.json", request.url)),
  );
  if (!response.ok) return null;
  let body: unknown;
  try {
    body = (await response.json()) as unknown;
  } catch {
    return null;
  }
  if (!body || typeof body !== "object" || !("slugs" in body)) return null;
  const slugs = (body as { slugs?: unknown }).slugs;
  if (!Array.isArray(slugs) || slugs.some((slug) => typeof slug !== "string")) {
    return null;
  }
  return slugs;
}

function canonicalIpv4(text: string): string {
  const parts = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/
    .exec(text)
    ?.slice(1)
    .map(Number);
  if (!parts || parts.some((part) => part > 255)) {
    throw new Error("Endereço de IP inválido.");
  }
  return parts.join(".");
}

// Os 8 grupos do IPv6, com o `::` expandido e um IPv4 no fim convertido.
function ipv6Groups(text: string): number[] {
  const embedded = /^(.*:)(\d{1,3}(?:\.\d{1,3}){3})$/.exec(text);
  let body = text;
  if (embedded) {
    const [a = 0, b = 0, c = 0, d = 0] = canonicalIpv4(embedded[2] ?? "")
      .split(".")
      .map(Number);
    body = `${embedded[1] ?? ""}${((a << 8) | b).toString(16)}:${((c << 8) | d).toString(16)}`;
  }
  const halves = body.split("::");
  const side = (part = "") => (part === "" ? [] : part.split(":"));
  const left = side(halves[0]);
  const right = side(halves[1]);
  const missing = 8 - left.length - right.length;
  const valid =
    halves.length === 1 ? missing === 0 : halves.length === 2 && missing >= 1;
  const groups = [
    ...left,
    ...Array<string>(Math.max(missing, 0)).fill("0"),
    ...right,
  ];
  if (!valid || groups.some((group) => !/^[0-9a-f]{1,4}$/.test(group))) {
    throw new Error("Endereço de IP inválido.");
  }
  return groups.map((group) => Number.parseInt(group, 16));
}

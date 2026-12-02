import { createHmac } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

import { describe, expect, it } from "vitest";

import { buildHeaders, effectiveHeaders } from "../../src/integrations/headers";
import {
  canWrite,
  handleVotes,
  hashIp,
  ipKeys,
  isJsonContentType,
  isSlug,
} from "../../worker/votes";

const SALT = "sal";
const NOW = new Date("2026-11-23T23:00:00.000Z");
const DAY = "2026-11-23";
const IP = "203.0.113.9";
const SLUGS = ["artigo-dois", "artigo-um"] as const;
const MIGRATIONS = readdirSync("migrations")
  .filter((file) => file.endsWith(".sql"))
  .sort()
  .map((file) => join("migrations", file));

type VoteRow = {
  ip_hash: string;
  slug: string;
  day: string;
  net_hash: string;
};

describe("ipKeys", () => {
  it("usa o IPv4 inteiro, numa grafia só, no voto e na rede", () => {
    expect(ipKeys("198.51.100.24")).toEqual({
      vote: "198.51.100.24",
      net: "198.51.100.24",
    });
    expect(ipKeys("198.051.100.024")).toEqual(ipKeys("198.51.100.24"));
    expect(ipKeys("198.51.100.25").vote).not.toBe(ipKeys("198.51.100.24").vote);
  });

  it("no IPv6, o voto é o /64 e a rede é o /48, em qualquer grafia", () => {
    const keys = ipKeys("2001:db8:85a3:8d3::8a2e:370:7334");
    for (const spelling of [
      "2001:0db8:85a3:08d3:0000:8a2e:0370:7334",
      "2001:DB8:85A3:8D3::aaaa",
      " 2001:db8:85a3:8d3:1:2:3:4 ",
    ]) {
      expect(ipKeys(spelling)).toEqual(keys);
    }
    expect(keys.vote).not.toContain("aaaa");
    expect(keys.vote).not.toContain("8a2e");

    const sameNet = ipKeys("2001:db8:85a3:8d4::1");
    expect(sameNet.vote).not.toBe(keys.vote);
    expect(sameNet.net).toBe(keys.net);

    const otherNet = ipKeys("2001:db8:85a4:8d3::1");
    expect(otherNet.net).not.toBe(keys.net);
    expect(otherNet.vote).not.toBe(keys.vote);

    expect(ipKeys("fe80::1")).toEqual(
      ipKeys("fe80:0000:0000:0000:0000:0000:0000:0001"),
    );
    expect(ipKeys("::1")).toEqual(
      ipKeys("0000:0000:0000:0000:0000:0000:0000:0001"),
    );
    expect(ipKeys("::1").vote).not.toBe(ipKeys("fe80::1").vote);
  });

  it("a chave da rede do IPv6 nunca é a de um voto", () => {
    const keys = ipKeys("2001:db8:85a3:8d3::1");
    expect(keys.net).not.toBe(keys.vote);
    expect(keys.net).not.toBe(ipKeys("2001:db8:85a3::1").vote);
  });

  it("trata ::ffff:a.b.c.d como IPv4", () => {
    const ipv4 = ipKeys("198.51.100.24");
    expect(ipKeys("::ffff:198.51.100.24")).toEqual(ipv4);
    expect(ipKeys("::FFFF:198.051.100.024")).toEqual(ipv4);
    expect(ipKeys("0:0:0:0:0:ffff:198.51.100.24")).toEqual(ipv4);
    expect(ipKeys("0000:0000:0000:0000:0000:ffff:198.51.100.24")).toEqual(ipv4);
    expect(ipKeys("::ffff:c633:6418")).toEqual(ipv4);
  });

  it("rejeita o que não é endereço", () => {
    for (const text of [
      "",
      "198.51.100.256",
      "198.51.100",
      "2001::db8::1",
      "1:2:3",
      "1:2:3:4::5:6:7:8",
      "1:2:3:4:5:6:7:8:9",
      "12345::1",
      ":1:2:3:4:5:6:7",
      "::ffff:198.51.100.256",
      "pedroknoll.com",
    ]) {
      expect(() => ipKeys(text), text).toThrow();
    }
  });
});

describe("hashIp", () => {
  it("é o HMAC-SHA-256, em hex, com o sal como chave", async () => {
    const key = ipKeys("198.51.100.24").vote;
    const digest = await hashIp("sal-a", key);
    expect(digest).toBe(
      createHmac("sha256", "sal-a").update(key).digest("hex"),
    );
    expect(digest).toMatch(/^[0-9a-f]{64}$/);
    expect(digest).not.toBe(await sha256Hex(`sal-a:${key}`));
    expect(digest).not.toContain("198.51.100.24");
  });

  it("muda com o sal", async () => {
    const key = ipKeys("198.51.100.24").vote;
    expect(await hashIp("sal-a", key)).not.toBe(await hashIp("sal-b", key));
  });
});

describe("canWrite", () => {
  it("aceita pedroknoll.com com a Origin de produção", () => {
    expect(
      canWrite({
        hostname: "pedroknoll.com",
        host: "pedroknoll.com",
        origin: "https://pedroknoll.com",
      }),
    ).toBe(true);
  });

  it("recusa o workers.dev, o preview e Origin ausente ou diferente", () => {
    expect(
      canWrite({
        hostname: "blog.p-giacometo.workers.dev",
        host: "blog.p-giacometo.workers.dev",
        origin: "https://blog.p-giacometo.workers.dev",
      }),
    ).toBe(false);
    expect(
      canWrite({
        hostname: "pr-12-blog.p-giacometo.workers.dev",
        host: "pr-12-blog.p-giacometo.workers.dev",
        origin: "https://pr-12-blog.p-giacometo.workers.dev",
      }),
    ).toBe(false);
    expect(
      canWrite({
        hostname: "pedroknoll.com",
        host: "pedroknoll.com",
        origin: null,
      }),
    ).toBe(false);
    expect(
      canWrite({
        hostname: "pedroknoll.com",
        host: "pedroknoll.com",
        origin: "https://example.com",
      }),
    ).toBe(false);
  });

  it("com VOTES_WRITE=local, aceita o host local ou o http reescrito pelo wrangler dev", () => {
    expect(
      canWrite({
        hostname: "127.0.0.1",
        host: "127.0.0.1:8787",
        origin: "http://127.0.0.1:8787",
        votesWrite: "local",
      }),
    ).toBe(true);
    expect(
      canWrite({
        hostname: "localhost",
        host: "localhost:8787",
        origin: "http://localhost:8787",
        votesWrite: "local",
      }),
    ).toBe(true);
    expect(
      canWrite({
        hostname: "localhost",
        host: "localhost",
        origin: "http://localhost",
        votesWrite: "local",
      }),
    ).toBe(true);
    expect(
      canWrite({
        hostname: "pedroknoll.com",
        host: "pedroknoll.com",
        origin: "http://pedroknoll.com",
        votesWrite: "local",
      }),
    ).toBe(true);
    expect(
      canWrite({
        hostname: "pedroknoll.com",
        host: "pedroknoll.com",
        origin: "https://pedroknoll.com",
        votesWrite: "local",
      }),
    ).toBe(false);
    expect(
      canWrite({
        hostname: "127.0.0.1",
        host: "127.0.0.1:8787",
        origin: "http://127.0.0.1:8787",
      }),
    ).toBe(false);
    expect(
      canWrite({
        hostname: "127.0.0.1",
        host: "127.0.0.1:8787",
        origin: "https://pedroknoll.com",
        votesWrite: "local",
      }),
    ).toBe(false);
    expect(
      canWrite({
        hostname: "127.0.0.1",
        host: "127.0.0.1:8787",
        origin: "http://localhost:8787",
        votesWrite: "local",
      }),
    ).toBe(false);
    expect(
      canWrite({
        hostname: "127.0.0.1",
        host: "127.0.0.1:8787",
        origin: null,
        votesWrite: "local",
      }),
    ).toBe(false);
  });

  it("com VOTES_WRITE=preview, aceita o workers.dev com a Origin do mesmo host", () => {
    for (const host of [
      "pr-12-blog-preview.p-giacometo.workers.dev",
      "blog-preview.p-giacometo.workers.dev",
    ]) {
      expect(
        canWrite({
          hostname: host,
          host,
          origin: `https://${host}`,
          votesWrite: "preview",
        }),
      ).toBe(true);
    }
  });

  it("com VOTES_WRITE=preview, recusa outro host, outra Origin e o http", () => {
    const host = "pr-12-blog-preview.p-giacometo.workers.dev";
    expect(
      canWrite({
        hostname: "pedroknoll.com",
        host: "pedroknoll.com",
        origin: "https://pedroknoll.com",
        votesWrite: "preview",
      }),
    ).toBe(false);
    expect(
      canWrite({
        hostname: "127.0.0.1",
        host: "127.0.0.1:8787",
        origin: "http://127.0.0.1:8787",
        votesWrite: "preview",
      }),
    ).toBe(false);
    expect(
      canWrite({
        hostname: host,
        host,
        origin: "https://pr-13-blog-preview.p-giacometo.workers.dev",
        votesWrite: "preview",
      }),
    ).toBe(false);
    expect(
      canWrite({
        hostname: host,
        host,
        origin: `http://${host}`,
        votesWrite: "preview",
      }),
    ).toBe(false);
    expect(
      canWrite({
        hostname: host,
        host,
        origin: null,
        votesWrite: "preview",
      }),
    ).toBe(false);
    expect(
      canWrite({
        hostname: "workers.dev.example.com",
        host: "workers.dev.example.com",
        origin: "https://workers.dev.example.com",
        votesWrite: "preview",
      }),
    ).toBe(false);
  });
});

describe("isJsonContentType", () => {
  it("aceita application/json com ou sem charset", () => {
    expect(isJsonContentType("application/json")).toBe(true);
    expect(isJsonContentType("application/json; charset=utf-8")).toBe(true);
    expect(isJsonContentType("application/json;charset=UTF-8")).toBe(true);
    expect(isJsonContentType("Application/JSON")).toBe(true);
  });

  it("recusa outro tipo e o header ausente", () => {
    expect(isJsonContentType("text/plain")).toBe(false);
    expect(isJsonContentType("application/jsonl")).toBe(false);
    expect(isJsonContentType(null)).toBe(false);
    expect(isJsonContentType("")).toBe(false);
  });
});

describe("isSlug", () => {
  it("segue o formato do id do post", () => {
    expect(isSlug("fixture-mdx")).toBe(true);
    expect(isSlug("2026-10-rascunho-de-teste")).toBe(true);
    expect(isSlug("Maiuscula")).toBe(false);
    expect(isSlug("a/b")).toBe(false);
    expect(isSlug("a_b")).toBe(false);
    expect(isSlug("")).toBe(false);
  });
});

describe("handleVotes", () => {
  it("em pedroknoll.com, grava uma vez e lista o catálogo com zero", async () => {
    const db = fakeDb();
    const env = voteEnv(db, SALT);
    const listed = await handleVotes(getRequest(), env, NOW);
    expect(listed.status).toBe(200);
    expect(await listed.json()).toEqual({
      votes: { "artigo-dois": 0, "artigo-um": 0 },
    });
    expectApiHeaders(listed);

    const voted = await handleVotes(postRequest(), env, NOW);
    expect(voted.status).toBe(200);
    expect(await voted.json()).toEqual({ slug: "artigo-um", votes: 1 });
    expectApiHeaders(voted);
    expect(voted.headers.get("cache-control")).toBe("no-store");
    const ipHash = await hashIp(SALT, ipKeys(IP).vote);
    expect(db.rows).toEqual([
      { ip_hash: ipHash, slug: "artigo-um", day: DAY, net_hash: ipHash },
    ]);
    expect(db.rows[0]?.ip_hash).not.toContain(IP);
    expect(db.rows[0]?.net_hash).not.toContain(IP);

    const again = await handleVotes(postRequest(), env, NOW);
    expect(again.status).toBe(200);
    expect(await again.json()).toEqual({ slug: "artigo-um", votes: 1 });
    expect(db.rows).toHaveLength(1);

    const after = await handleVotes(getRequest(), env, NOW);
    expect(await after.json()).toEqual({
      votes: { "artigo-dois": 0, "artigo-um": 1 },
    });
  });

  it("no workers.dev a API lê e o POST não grava", async () => {
    const db = fakeDb();
    const env = voteEnv(db, SALT);
    const listed = await handleVotes(
      new Request("https://blog.p-giacometo.workers.dev/api/votes"),
      env,
      NOW,
    );
    expect(listed.status).toBe(200);
    expect(await listed.json()).toEqual({
      votes: { "artigo-dois": 0, "artigo-um": 0 },
    });

    const response = await handleVotes(
      postRequest("https://blog.p-giacometo.workers.dev/api/votes"),
      env,
      NOW,
    );
    expect(response.status).toBe(403);
    expect(db.inserts).toBe(0);
    expect(db.rows).toHaveLength(0);
    expectApiHeaders(response);
  });

  it("no Worker de preview, o POST grava no D1 dele", async () => {
    const url = "https://pr-12-blog-preview.p-giacometo.workers.dev/api/votes";
    const db = fakeDb();
    const env = { ...voteEnv(db, SALT), VOTES_WRITE: "preview" };
    const response = await handleVotes(
      postRequest(url, {
        origin: "https://pr-12-blog-preview.p-giacometo.workers.dev",
      }),
      env,
      NOW,
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ slug: "artigo-um", votes: 1 });
    const ipHash = await hashIp(SALT, ipKeys(IP).vote);
    expect(db.rows).toEqual([
      { ip_hash: ipHash, slug: "artigo-um", day: DAY, net_hash: ipHash },
    ]);
  });

  it("responde 403 e 415 sem gravar", async () => {
    for (const request of [
      postRequest("https://pedroknoll.com/api/votes", { origin: null }),
      postRequest("https://pedroknoll.com/api/votes", {
        origin: "https://example.com",
      }),
    ]) {
      const db = fakeDb();
      const response = await handleVotes(request, voteEnv(db, SALT), NOW);
      expect(response.status).toBe(403);
      expect(db.inserts).toBe(0);
    }

    const db = fakeDb();
    const response = await handleVotes(
      postRequest("https://pedroknoll.com/api/votes", {
        contentType: "text/plain",
        body: JSON.stringify({ slug: "artigo-um" }),
      }),
      voteEnv(db, SALT),
      NOW,
    );
    expect(response.status).toBe(415);
    expect(db.inserts).toBe(0);
    expect(db.rows).toHaveLength(0);
  });

  it("responde 400 sem gravar quando o slug está fora do formato, do catálogo ou do corpo", async () => {
    const cases = [
      JSON.stringify({ slug: "nao-publicado" }),
      JSON.stringify({ slug: "Maiuscula" }),
      "{",
      "{}",
      JSON.stringify({ slug: 1 }),
    ];
    for (const body of cases) {
      const db = fakeDb();
      const response = await handleVotes(
        postRequest("https://pedroknoll.com/api/votes", { body }),
        voteEnv(db, SALT),
        NOW,
      );
      expect(response.status).toBe(400);
      expect(db.inserts).toBe(0);
      expect(db.rows).toHaveLength(0);
    }
  });

  it("responde 400 sem gravar quando o corpo passa de 1 KB", async () => {
    const db = fakeDb();
    const body = JSON.stringify({
      slug: "artigo-um",
      pad: "a".repeat(1024),
    });
    expect(body.length).toBeGreaterThan(1024);
    const response = await handleVotes(
      postRequest("https://pedroknoll.com/api/votes", { body }),
      voteEnv(db, SALT),
      NOW,
    );
    expect(response.status).toBe(400);
    expect(db.inserts).toBe(0);
  });

  it("responde 400 sem ler o corpo quando o Content-Length falta ou passa de 1 KB", async () => {
    for (const contentLength of [null, "1025", "5000000", "abc", "-1"]) {
      const db = fakeDb();
      let pulled = false;
      // highWaterMark 0: o stream só puxa quando alguém lê.
      const body = new ReadableStream<Uint8Array>(
        {
          pull() {
            pulled = true;
            throw new Error("o corpo foi lido");
          },
        },
        { highWaterMark: 0 },
      );
      const response = await handleVotes(
        postRequest("https://pedroknoll.com/api/votes", {
          stream: body,
          contentLength,
        }),
        voteEnv(db, SALT),
        NOW,
      );
      expect(response.status, String(contentLength)).toBe(400);
      expect(pulled, String(contentLength)).toBe(false);
      expect(db.inserts).toBe(0);
    }
  });

  it("para de ler e responde 400 quando o corpo passa do Content-Length declarado", async () => {
    const db = fakeDb();
    const chunk = new TextEncoder().encode("a".repeat(512));
    let pulls = 0;
    const body = new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          pulls += 1;
          if (pulls > 10) throw new Error("leu além do teto");
          controller.enqueue(chunk);
        },
      },
      { highWaterMark: 0 },
    );
    const response = await handleVotes(
      postRequest("https://pedroknoll.com/api/votes", {
        stream: body,
        contentLength: "20",
      }),
      voteEnv(db, SALT),
      NOW,
    );
    expect(response.status).toBe(400);
    expect(pulls).toBe(1);
    expect(db.inserts).toBe(0);
  });

  it("aceita o corpo de 1 KB exato", async () => {
    const db = fakeDb();
    const base = JSON.stringify({ slug: "artigo-um", pad: "" });
    const body = JSON.stringify({
      slug: "artigo-um",
      pad: "a".repeat(1024 - base.length),
    });
    expect(new TextEncoder().encode(body).byteLength).toBe(1024);
    const response = await handleVotes(
      postRequest("https://pedroknoll.com/api/votes", { body }),
      voteEnv(db, SALT),
      NOW,
    );
    expect(response.status).toBe(200);
    expect(db.rows).toHaveLength(1);
  });

  it("não soma o mesmo par no dia seguinte", async () => {
    const ipHash = await hashIp(SALT, ipKeys(IP).vote);
    const db = fakeDb([
      { ip_hash: ipHash, slug: "artigo-um", day: "2026-11-22" },
    ]);
    const response = await handleVotes(postRequest(), voteEnv(db, SALT), NOW);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ slug: "artigo-um", votes: 1 });
    expect(db.rows).toHaveLength(1);
  });

  it("aceita o vigésimo voto novo do dia e recusa o seguinte", async () => {
    const ipHash = await hashIp(SALT, ipKeys(IP).vote);
    const slugs = Array.from({ length: 21 }, (_, index) => `cap-${index}`);
    const nineteenth = fakeDb(
      slugs.slice(0, 19).map((slug) => ({ ip_hash: ipHash, slug, day: DAY })),
    );
    const allowed = await handleVotes(
      postRequest("https://pedroknoll.com/api/votes", {
        body: JSON.stringify({ slug: "cap-19" }),
      }),
      voteEnv(nineteenth, SALT, slugs),
      NOW,
    );
    expect(allowed.status).toBe(200);
    expect(nineteenth.rows).toHaveLength(20);

    const capped = fakeDb(
      slugs.slice(0, 20).map((slug) => ({ ip_hash: ipHash, slug, day: DAY })),
    );
    const refused = await handleVotes(
      postRequest("https://pedroknoll.com/api/votes", {
        body: JSON.stringify({ slug: "cap-20" }),
      }),
      voteEnv(capped, SALT, slugs),
      NOW,
    );
    expect(refused.status).toBe(429);
    expect(capped.inserts).toBe(0);
    expect(capped.rows).toHaveLength(20);
  });

  it("não conta o histórico de outro dia no teto", async () => {
    const ipHash = await hashIp(SALT, ipKeys(IP).vote);
    const old = Array.from({ length: 20 }, (_, index) => ({
      ip_hash: ipHash,
      slug: `old-${index}`,
      day: "2026-11-22",
    }));
    const db = fakeDb(old);
    const response = await handleVotes(
      postRequest(),
      voteEnv(db, SALT, ["artigo-um", ...old.map((row) => row.slug)]),
      NOW,
    );
    expect(response.status).toBe(200);
    expect(db.rows).toHaveLength(21);
  });

  it("no IPv6, o teto de 20 votos novos no dia vale para o /48 inteiro", async () => {
    const slugs = Array.from({ length: 22 }, (_, index) => `rede-${index}`);
    const db = fakeDb();
    const env = voteEnv(db, SALT, slugs);
    const vote = (ip: string, slug: string) =>
      handleVotes(
        postRequest("https://pedroknoll.com/api/votes", {
          ip,
          body: JSON.stringify({ slug }),
        }),
        env,
        NOW,
      );

    for (let index = 0; index < 20; index += 1) {
      const response = await vote(
        `2001:db8:85a3:${index.toString(16)}::1`,
        slugs[index] ?? "",
      );
      expect(response.status, String(index)).toBe(200);
    }
    expect(db.rows).toHaveLength(20);
    expect(new Set(db.rows.map((row) => row.ip_hash)).size).toBe(20);
    expect(new Set(db.rows.map((row) => row.net_hash)).size).toBe(1);

    const refused = await vote("2001:db8:85a3:ff::1", "rede-20");
    expect(refused.status).toBe(429);
    expect(await refused.json()).toEqual({ error: "too_many" });
    expect(db.rows).toHaveLength(20);

    const otherNet = await vote("2001:db8:85a4::1", "rede-20");
    expect(otherNet.status).toBe(200);
    expect(db.rows).toHaveLength(21);

    const nextDay = await handleVotes(
      postRequest("https://pedroknoll.com/api/votes", {
        ip: "2001:db8:85a3:ff::1",
        body: JSON.stringify({ slug: "rede-21" }),
      }),
      env,
      new Date("2026-11-24T00:00:00.000Z"),
    );
    expect(nextDay.status).toBe(200);
  });

  it("no IPv6, um /64 que já votou num post não soma de novo, em outra grafia", async () => {
    const db = fakeDb();
    const env = voteEnv(db, SALT);
    for (const ip of ["2001:db8:85a3:8d3::1", "2001:0DB8:85A3:08D3:ffff::9"]) {
      const response = await handleVotes(
        postRequest("https://pedroknoll.com/api/votes", { ip }),
        env,
        NOW,
      );
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ slug: "artigo-um", votes: 1 });
    }
    expect(db.rows).toHaveLength(1);
  });

  it("a contagem do GET vem do total por post e não soma o voto repetido", async () => {
    const db = fakeDb();
    const env = voteEnv(db, SALT);
    for (const ip of [IP, IP, "198.51.100.1", "2001:db8::1"]) {
      await handleVotes(
        postRequest("https://pedroknoll.com/api/votes", { ip }),
        env,
        NOW,
      );
    }
    const listed = await handleVotes(getRequest(), env, NOW);
    expect(await listed.json()).toEqual({
      votes: { "artigo-dois": 0, "artigo-um": 3 },
    });
    expect(db.totals()).toEqual({ "artigo-um": 3 });
  });

  it("a migração leva os votos já gravados ao total de cada post", async () => {
    const [first, ...rest] = MIGRATIONS;
    const sqlite = new DatabaseSync(":memory:");
    sqlite.exec(readFileSync(first ?? "", "utf8"));
    const insert = sqlite.prepare(
      "INSERT INTO votes (ip_hash, slug, day) VALUES (?, ?, ?)",
    );
    insert.run("a", "artigo-um", "2026-11-20");
    insert.run("b", "artigo-um", "2026-11-21");
    insert.run("a", "artigo-dois", "2026-11-21");
    for (const file of rest) sqlite.exec(readFileSync(file, "utf8"));

    const db = d1(sqlite);
    const env = voteEnv(db, SALT);
    const listed = await handleVotes(getRequest(), env, NOW);
    expect(await listed.json()).toEqual({
      votes: { "artigo-dois": 1, "artigo-um": 2 },
    });

    const voted = await handleVotes(postRequest(), env, NOW);
    expect(await voted.json()).toEqual({ slug: "artigo-um", votes: 3 });
  });

  it("sem VOTE_IP_SALT, responde 500 sem gravar", async () => {
    const db = fakeDb();
    const response = await handleVotes(
      postRequest(),
      { DB: db, ASSETS: fakeAssets(SLUGS) },
      NOW,
    );
    expect(response.status).toBe(500);
    expect(db.inserts).toBe(0);
    expect(db.rows).toHaveLength(0);
  });

  it("sem CF-Connecting-IP, responde 400 sem gravar", async () => {
    const db = fakeDb();
    const response = await handleVotes(
      postRequest("https://pedroknoll.com/api/votes", { ip: null }),
      voteEnv(db, SALT),
      NOW,
    );
    expect(response.status).toBe(400);
    expect(db.inserts).toBe(0);
  });
});

function expectApiHeaders(response: Response) {
  const applied = effectiveHeaders(
    buildHeaders({ scripts: [], styles: [] }),
    "/api/votes",
  );
  for (const name of [
    "strict-transport-security",
    "x-content-type-options",
    "referrer-policy",
    "permissions-policy",
  ]) {
    expect(response.headers.get(name)).toBe(applied.get(name)?.[0]);
  }
  expect(response.headers.get("content-type")).toBe(
    "application/json; charset=utf-8",
  );
  expect(response.headers.get("content-security-policy")).toBe(
    "default-src 'none'; frame-ancestors 'none'",
  );
  expect(response.headers.get("x-robots-tag")).toBe("noindex");
  expect(response.headers.get("cache-control")).toBe("no-store");
}

function voteEnv(
  db: ReturnType<typeof fakeDb>,
  salt: string,
  slugs: readonly string[] = SLUGS,
) {
  return {
    DB: db,
    ASSETS: fakeAssets(slugs),
    VOTE_IP_SALT: salt,
  };
}

function getRequest(): Request {
  return new Request("https://pedroknoll.com/api/votes");
}

function postRequest(
  url = "https://pedroknoll.com/api/votes",
  options: {
    origin?: string | null;
    contentType?: string | null;
    body?: string;
    stream?: ReadableStream<Uint8Array>;
    contentLength?: string | null;
    ip?: string | null;
  } = {},
): Request {
  const headers = new Headers();
  const origin =
    options.origin === undefined ? "https://pedroknoll.com" : options.origin;
  if (origin) headers.set("origin", origin);
  const contentType =
    options.contentType === undefined
      ? "application/json; charset=utf-8"
      : options.contentType;
  if (contentType) headers.set("content-type", contentType);
  const ip = options.ip === undefined ? IP : options.ip;
  if (ip) headers.set("cf-connecting-ip", ip);
  if (options.stream) {
    if (options.contentLength) {
      headers.set("content-length", options.contentLength);
    }
    return new Request(url, {
      method: "POST",
      headers,
      body: options.stream,
      duplex: "half",
    } as RequestInit);
  }
  const body = options.body ?? JSON.stringify({ slug: "artigo-um" });
  // O Request do Node não põe o Content-Length; o do navegador põe.
  const contentLength =
    options.contentLength === undefined
      ? String(new TextEncoder().encode(body).byteLength)
      : options.contentLength;
  if (contentLength) headers.set("content-length", contentLength);
  return new Request(url, { method: "POST", headers, body });
}

function fakeAssets(slugs: readonly string[]) {
  return {
    fetch(input: Request | string): Promise<Response> {
      const url = new URL(typeof input === "string" ? input : input.url);
      if (url.pathname !== "/api/catalogo.json") {
        return Promise.resolve(new Response(null, { status: 404 }));
      }
      return Promise.resolve(Response.json({ slugs: [...slugs] }));
    },
  };
}

// O D1 dos testes é o SQLite do Node com as migrações reais.
function fakeDb(initial: readonly Omit<VoteRow, "net_hash">[] = []) {
  const sqlite = new DatabaseSync(":memory:");
  for (const file of MIGRATIONS) sqlite.exec(readFileSync(file, "utf8"));
  const insert = sqlite.prepare(
    "INSERT INTO votes (ip_hash, slug, day, net_hash) VALUES (?, ?, ?, ?)",
  );
  const total = sqlite.prepare(
    "INSERT INTO vote_totals (slug, n) VALUES (?, 1) ON CONFLICT (slug) DO UPDATE SET n = n + 1",
  );
  for (const row of initial) {
    insert.run(row.ip_hash, row.slug, row.day, row.ip_hash);
    total.run(row.slug);
  }
  return d1(sqlite);
}

function d1(sqlite: DatabaseSync) {
  const state = {
    inserts: 0,
    get rows(): VoteRow[] {
      return sqlite
        .prepare(
          "SELECT ip_hash, slug, day, net_hash FROM votes ORDER BY day, slug, ip_hash",
        )
        .all()
        .map((row) => ({ ...row }) as VoteRow);
    },
    totals(): Record<string, number> {
      const rows = sqlite
        .prepare("SELECT slug, n FROM vote_totals WHERE n > 0 ORDER BY slug")
        .all() as { slug: string; n: number }[];
      return Object.fromEntries(rows.map((row) => [row.slug, row.n]));
    },
    prepare(sql: string) {
      const statement = sqlite.prepare(sql);
      return {
        bind(...params: string[]) {
          return {
            first<T>(): Promise<T | null> {
              const row = statement.get(...params);
              return Promise.resolve(row ? ({ ...row } as T) : null);
            },
            all<T>(): Promise<{ results: T[] }> {
              const rows = statement.all(...params);
              return Promise.resolve({
                results: rows.map((row) => ({ ...row }) as T),
              });
            },
            run(): Promise<{ meta: { changes: number } }> {
              if (/^\s*insert\s+(or\s+ignore\s+)?into\s+votes\b/i.test(sql)) {
                state.inserts += 1;
              }
              const result = statement.run(...params);
              return Promise.resolve({
                meta: { changes: Number(result.changes) },
              });
            },
          };
        },
      };
    },
  };
  return state;
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

-- Hash da rede (IPv4 inteiro ou prefixo /48 do IPv6), só para o teto diário.
-- As linhas antigas recebem o próprio ip_hash: o teto só lê o dia corrente.
ALTER TABLE votes ADD COLUMN net_hash TEXT NOT NULL DEFAULT '';
UPDATE votes SET net_hash = ip_hash;

DROP INDEX votes_ip_day;
CREATE INDEX votes_net_day ON votes (net_hash, day);

-- Total por post: o GET lê uma linha por post, e não a tabela dos votos.
CREATE TABLE vote_totals (
  slug TEXT PRIMARY KEY,
  n INTEGER NOT NULL
) WITHOUT ROWID;

INSERT INTO vote_totals (slug, n)
SELECT slug, COUNT(*) FROM votes GROUP BY slug;

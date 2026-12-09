\set ON_ERROR_STOP on
\pset tuples_only on
\pset format unaligned
BEGIN;

CREATE EXTENSION IF NOT EXISTS vector;
SELECT 'PostgreSQL ' || current_setting('server_version') || ' | pgvector ' || extversion
FROM pg_extension WHERE extname = 'vector';

CREATE ROLE atlas_vector_reader;
CREATE TEMP TABLE runbooks (id int PRIMARY KEY, team text NOT NULL, embedding vector(2) NOT NULL);
INSERT INTO runbooks
SELECT i, CASE WHEN i > 80 THEN 'A' ELSE 'B' END, ARRAY[i, 0]::vector(2)
FROM generate_series(1, 120) AS i;
ANALYZE runbooks;
ALTER TABLE runbooks ENABLE ROW LEVEL SECURITY;
CREATE POLICY reader_team ON runbooks FOR SELECT TO atlas_vector_reader USING (team = 'A');
GRANT SELECT ON runbooks TO atlas_vector_reader;
SET LOCAL ROLE atlas_vector_reader;

SELECT 'Exact: ' || string_agg(id::text, ', ' ORDER BY distance)
FROM (
  SELECT id, embedding <-> '[0,0]' AS distance
  FROM runbooks WHERE team = 'A' ORDER BY embedding <-> '[0,0]' LIMIT 3
) AS nearest;

RESET ROLE;
CREATE INDEX runbooks_hnsw ON runbooks USING hnsw (embedding vector_l2_ops);
SET LOCAL ROLE atlas_vector_reader;

-- Ép HNSW cho fixture nhỏ để quan sát scan rồi lọc.
SET LOCAL enable_seqscan = off;
SET LOCAL hnsw.ef_search = 8;
SET LOCAL hnsw.iterative_scan = off;
EXPLAIN (COSTS OFF)
SELECT id FROM runbooks WHERE team = 'A' ORDER BY embedding <-> '[0,0]' LIMIT 3;

SELECT 'ANN một lượt: ' || count(*) FROM (
  SELECT id FROM runbooks WHERE team = 'A' ORDER BY embedding <-> '[0,0]' LIMIT 3
) AS nearest;

SET LOCAL hnsw.iterative_scan = strict_order;
SELECT 'ANN quét tiếp: ' || string_agg(id::text, ', ' ORDER BY distance)
FROM (
  SELECT id, embedding <-> '[0,0]' AS distance
  FROM runbooks WHERE team = 'A' ORDER BY embedding <-> '[0,0]' LIMIT 3
) AS nearest;

DO $$
DECLARE
  actual int[];
  plan json;
BEGIN
  IF EXISTS (SELECT 1 FROM runbooks WHERE team = 'B') THEN
    RAISE EXCEPTION 'RLS để lộ hàng ngoài nhóm';
  END IF;

  EXECUTE 'EXPLAIN (FORMAT JSON) SELECT id FROM runbooks WHERE team = ''A'' ORDER BY embedding <-> ''[0,0]'' LIMIT 3'
    INTO plan;
  IF position('runbooks_hnsw' IN plan::text) = 0 THEN
    RAISE EXCEPTION 'Plan không dùng HNSW';
  END IF;

  SELECT array_agg(id ORDER BY distance) INTO actual FROM (
    SELECT id, embedding <-> '[0,0]' AS distance
    FROM runbooks WHERE team = 'A' ORDER BY embedding <-> '[0,0]' LIMIT 3
  ) AS nearest;
  IF actual IS DISTINCT FROM ARRAY[81, 82, 83] THEN
    RAISE EXCEPTION 'Quét tiếp trả kết quả ngoài kỳ vọng: %', actual;
  END IF;

  PERFORM set_config('hnsw.iterative_scan', 'off', true);
  SELECT array_agg(id ORDER BY distance) INTO actual FROM (
    SELECT id, embedding <-> '[0,0]' AS distance
    FROM runbooks WHERE team = 'A' ORDER BY embedding <-> '[0,0]' LIMIT 3
  ) AS nearest;
  IF actual IS NOT NULL THEN
    RAISE EXCEPTION 'Kỳ vọng một lượt ANN chưa tới nhóm A';
  END IF;
END $$;
ROLLBACK;

-- E0-S3: enable the pgvector extension BEFORE any vector(...) column or HNSW
-- index is created. The pgvector/pgvector:pg16 image ships the extension files
-- but does not auto-enable it per database. Idempotent + RDS-portable (no
-- superuser tricks beyond CREATE EXTENSION). DEC-015 / DEC-024.
CREATE EXTENSION IF NOT EXISTS vector;

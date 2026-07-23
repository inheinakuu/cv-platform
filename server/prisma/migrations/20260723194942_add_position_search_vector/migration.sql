-- Postgres keeps this column in sync automatically on every insert/update —
-- there is no trigger to maintain and no risk of the index drifting from the data.
ALTER TABLE "Position" DROP COLUMN "searchVector";
ALTER TABLE "Position" ADD COLUMN "searchVector" tsvector
  GENERATED ALWAYS AS (to_tsvector('english', "title" || ' ' || "description")) STORED;

CREATE INDEX "Position_searchVector_idx" ON "Position" USING GIN ("searchVector");

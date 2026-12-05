-- Hooook live duels. One row per player per room; the room lives as long as its rows.
CREATE TABLE IF NOT EXISTS duel_rows (
  room       text        NOT NULL,
  pid        text        NOT NULL,
  role       text        NOT NULL CHECK (role IN ('host', 'guest')),
  row        jsonb       NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room, pid)
);
CREATE INDEX IF NOT EXISTS duel_rows_updated ON duel_rows (updated_at);

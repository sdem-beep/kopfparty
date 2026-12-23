CREATE TABLE IF NOT EXISTS checkout_orders (
  owner_hash TEXT PRIMARY KEY NOT NULL,
  attempt TEXT NOT NULL UNIQUE,
  started_at INTEGER NOT NULL,
  locale TEXT NOT NULL,
  product_id TEXT NOT NULL,
  session_id TEXT UNIQUE,
  verified_status TEXT,
  verified_at INTEGER
);
CREATE TABLE IF NOT EXISTS checkout_limits (
  bucket INTEGER NOT NULL,
  peer TEXT NOT NULL,
  requests INTEGER NOT NULL,
  PRIMARY KEY (bucket, peer)
);

CREATE TABLE IF NOT EXISTS agro_coop_rooms (
  code TEXT PRIMARY KEY NOT NULL,
  owner TEXT NOT NULL,
  created INTEGER NOT NULL,
  expires INTEGER NOT NULL,
  revision INTEGER NOT NULL DEFAULT 0,
  farm TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS agro_coop_owner_expiry ON agro_coop_rooms(owner, expires);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS agro_coop_players (
  room TEXT NOT NULL REFERENCES agro_coop_rooms(code) ON DELETE CASCADE,
  identity TEXT NOT NULL,
  slot INTEGER NOT NULL CHECK (slot IN (1, 2)),
  seen INTEGER NOT NULL DEFAULT 0,
  pose TEXT,
  PRIMARY KEY (room, identity),
  UNIQUE (room, slot)
);

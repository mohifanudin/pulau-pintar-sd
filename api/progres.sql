CREATE TABLE IF NOT EXISTS game_progress (
  player_key TEXT NOT NULL REFERENCES quiz_wallets(player_key),
  game TEXT NOT NULL,
  completed INTEGER NOT NULL CHECK(completed BETWEEN 1 AND 10),
  PRIMARY KEY(player_key,game)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS quiz_wallets (
  player_key TEXT PRIMARY KEY REFERENCES players(player_key),
  stars INTEGER NOT NULL DEFAULT 0 CHECK(stars >= 0),
  lives INTEGER GENERATED ALWAYS AS (stars / 25) STORED,
  park_open INTEGER NOT NULL DEFAULT 0 CHECK(park_open IN (0,1)),
  revision INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS quiz_wallet_awards (
  player_key TEXT NOT NULL REFERENCES quiz_wallets(player_key),
  attempt TEXT NOT NULL,
  points INTEGER NOT NULL CHECK(points BETWEEN 1 AND 200),
  PRIMARY KEY(player_key,attempt)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS quiz_wallet_rescues (
  player_key TEXT NOT NULL REFERENCES quiz_wallets(player_key),
  rescue TEXT NOT NULL,
  PRIMARY KEY(player_key,rescue)
) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS quiz_credit_new AFTER INSERT ON quiz_wallet_awards
BEGIN
  UPDATE quiz_wallets SET stars=stars+NEW.points,
    park_open=MAX(park_open,stars+NEW.points>=100),revision=revision+1
  WHERE player_key=NEW.player_key;
END;
CREATE TRIGGER IF NOT EXISTS quiz_credit_increment AFTER UPDATE OF points ON quiz_wallet_awards
WHEN NEW.points>OLD.points
BEGIN
  UPDATE quiz_wallets SET stars=stars+NEW.points-OLD.points,
    park_open=MAX(park_open,stars+NEW.points-OLD.points>=100),revision=revision+1
  WHERE player_key=NEW.player_key;
END;
CREATE TRIGGER IF NOT EXISTS quiz_debit_rescue AFTER INSERT ON quiz_wallet_rescues
BEGIN
  UPDATE quiz_wallets SET stars=stars-25,revision=revision+1 WHERE player_key=NEW.player_key;
END;

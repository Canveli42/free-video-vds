import {db} from '../storage.mjs';

db.exec(`
CREATE TABLE IF NOT EXISTS photo_pool(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 file TEXT NOT NULL UNIQUE,
 width INTEGER NOT NULL,
 height INTEGER NOT NULL,
 in_use INTEGER NOT NULL DEFAULT 0,
 profile_id TEXT,
 added_at INTEGER NOT NULL,
 last_used_at INTEGER
);
CREATE INDEX IF NOT EXISTS photo_pool_free ON photo_pool(in_use);
CREATE TABLE IF NOT EXISTS photo_history(
 profile_id TEXT NOT NULL,
 photo_id INTEGER NOT NULL,
 used_at INTEGER NOT NULL,
 PRIMARY KEY(profile_id,photo_id)
);
CREATE TABLE IF NOT EXISTS source_profiles(
 escort_id TEXT PRIMARY KEY,
 source TEXT NOT NULL DEFAULT 'escortnews',
 city TEXT,
 detail_url TEXT NOT NULL,
 thumb_hash TEXT,
 name TEXT,
 phone TEXT,
 content_hash TEXT,
 photo_id INTEGER,
 locked INTEGER NOT NULL DEFAULT 0,
 auto_hidden INTEGER NOT NULL DEFAULT 0,
 first_seen INTEGER NOT NULL,
 last_seen INTEGER NOT NULL,
 missing_since INTEGER,
 band_entered_at INTEGER,
 clicks_since_band INTEGER NOT NULL DEFAULT 0,
 swap_count INTEGER NOT NULL DEFAULT 0,
 last_shown_at INTEGER,
 profile_id TEXT
);
CREATE INDEX IF NOT EXISTS source_profiles_city ON source_profiles(city,auto_hidden);
CREATE TABLE IF NOT EXISTS source_changes(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 escort_id TEXT NOT NULL,
 kind TEXT NOT NULL,
 detail TEXT,
 created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS source_changes_recent ON source_changes(created_at);
CREATE TABLE IF NOT EXISTS source_config(
 key TEXT PRIMARY KEY,
 value TEXT NOT NULL
);
`);

export {db};

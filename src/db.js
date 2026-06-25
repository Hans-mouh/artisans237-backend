// src/db.js — opens (or creates) the SQLite database file and defines the schema.
// Uses Node's BUILT-IN SQLite support (node:sqlite) — no extra package needed,
// no native compilation, no Python/build tools required. This is why the
// earlier "gyp ERR! find Python" errors happened: that was a different SQLite
// package trying to compile itself. This version avoids that entirely.

const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const dbPath = path.join(__dirname, '..', 'data.sqlite');
const db = new DatabaseSync(dbPath, { enableForeignKeyConstraints: true });

db.exec('PRAGMA journal_mode = WAL;');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role TEXT NOT NULL CHECK(role IN ('customer','provider','admin')),
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    phone TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS provider_profiles (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    trade TEXT NOT NULL,
    quartier TEXT NOT NULL,
    price TEXT DEFAULT 'À définir',
    bio TEXT DEFAULT '',
    rating REAL DEFAULT 4.0,
    verified INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    customer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date TEXT,
    time TEXT,
    address TEXT,
    description TEXT,
    amount INTEGER DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','declined')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

module.exports = db;

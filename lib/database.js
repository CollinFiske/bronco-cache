// Database initialization - used by API routes
let Database;
let path;
let fs;

// Dynamic require for Node.js environment
try {
  Database = require('better-sqlite3');
  path = require('path');
  fs = require('fs');
} catch (e) {
  // For ES modules
  import('better-sqlite3').then(m => { Database = m.default; });
  import('path').then(m => { path = m.default; });
  import('fs').then(m => { fs = m.default; });
}

let db = null;

function initializeDatabase() {
  if (db) return db;

  const dbPath = path.join(process.cwd(), 'flashcards.db');

  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  // Create tables if they don't exist
  const createTablesSQL = `
    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id),
      question TEXT NOT NULL,
      question_image TEXT,
      answer TEXT NOT NULL,
      answer_image TEXT,
      ease_factor REAL DEFAULT 2.5,
      interval_days INTEGER DEFAULT 1,
      next_review_date DATE DEFAULT CURRENT_DATE,
      repetitions INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      current_card_id INTEGER REFERENCES cards(id),
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS dates (
      day DATE PRIMARY KEY,
      cards_studied INTEGER NOT NULL DEFAULT 0
    );
  `;

  // Split and execute each statement
  const statements = createTablesSQL
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  for (const stmt of statements) {
    try {
      db.exec(stmt);
    } catch (error) {
      if (!error.message.includes('already exists')) {
        console.error('Database initialization error:', error);
      }
    }
  }

  // Ensure default user exists
  try {
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
    if (userCount.count === 0) {
      db.prepare('INSERT INTO users (username) VALUES (?)').run('default_user');
    }
  } catch (error) {
    console.error('Error creating default user:', error);
  }

  return db;
}

export function getDatabase() {
  if (!db) {
    initializeDatabase();
  }
  return db;
}

export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}

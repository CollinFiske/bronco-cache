import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Determine database path
const dbPath = path.join(process.cwd(), 'flashcards.db');

// Initialize database
let db;

export function getDatabase() {
  if (!db) {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    initializeSchema();
  }
  return db;
}

function initializeSchema() {
  const schemaPath = path.join(process.cwd(), 'schema.sql');
  
  if (!fs.existsSync(schemaPath)) {
    console.warn('schema.sql not found, creating tables manually');
    createTablesManually();
    return;
  }

  const schema = fs.readFileSync(schemaPath, 'utf-8');
  const statements = schema
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  statements.forEach(statement => {
    try {
      db.exec(statement);
    } catch (error) {
      // Table might already exist
      if (!error.message.includes('already exists')) {
        console.warn('Schema error:', error.message);
      }
    }
  });
}

function createTablesManually() {
  const tables = [
    `CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS cards (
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
    )`,
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      current_card_id INTEGER REFERENCES cards(id),
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS dates (
      day DATE PRIMARY KEY,
      cards_studied INTEGER NOT NULL DEFAULT 0
    )`
  ];

  tables.forEach(sql => {
    try {
      db.exec(sql);
    } catch (error) {
      console.warn('Table creation error:', error.message);
    }
  });
}

export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}

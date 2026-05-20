#!/usr/bin/env node

// scripts/import-csv.js
// Usage: node scripts/import-csv.js <path-to-csv-file>
// CSV format: subject_name,question,answer,question_image,answer_image

const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const dbPath = path.join(__dirname, '..', 'flashcards.db');
const db = new Database(dbPath);

// Ensure tables exist
db.exec(`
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
`);

async function importCSV(filePath) {
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
  }

  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  const subjectCache = new Map();
  let lineNumber = 0;
  let successCount = 0;
  let errorCount = 0;

  // Pre-load existing subjects
  const existingSubjects = db.prepare('SELECT id, name FROM subjects').all();
  existingSubjects.forEach(s => {
    subjectCache.set(s.name.toLowerCase(), s.id);
  });

  for await (const line of rl) {
    lineNumber++;

    // Skip header or empty lines
    if (lineNumber === 1 || line.trim().length === 0) {
      continue;
    }

    try {
      const [subject, question, answer, questionImage, answerImage] = line.split(',').map(s => s.trim());

      if (!subject || !question || !answer) {
        console.error(`Line ${lineNumber}: Missing required fields (subject, question, answer)`);
        errorCount++;
        continue;
      }

      // Get or create subject
      let subjectId = subjectCache.get(subject.toLowerCase());
      if (!subjectId) {
        const result = db.prepare('INSERT INTO subjects (name) VALUES (?)').run(subject);
        subjectId = result.lastInsertRowid;
        subjectCache.set(subject.toLowerCase(), subjectId);
        console.log(`Created subject: ${subject}`);
      }

      // Insert card
      db.prepare(
        `INSERT INTO cards (subject_id, question, answer, question_image, answer_image)
         VALUES (?, ?, ?, ?, ?)`
      ).run(subjectId, question, answer, questionImage || null, answerImage || null);

      successCount++;
      console.log(`✓ Line ${lineNumber}: Card added to "${subject}"`);
    } catch (error) {
      console.error(`Line ${lineNumber}: ${error.message}`);
      errorCount++;
    }
  }

  console.log(`\n=== Import Complete ===`);
  console.log(`Successfully imported: ${successCount} cards`);
  if (errorCount > 0) {
    console.log(`Errors: ${errorCount}`);
  }

  db.close();
}

const csvFile = process.argv[2];
if (!csvFile) {
  console.error('Usage: node scripts/import-csv.js <path-to-csv-file>');
  console.error('\nCSV Format (with header):');
  console.error('subject_name,question,answer,question_image,answer_image');
  console.error('\nExample:');
  console.error('Spanish,Hola,Hello,');
  console.error('Spanish,Adiós,Goodbye,');
  process.exit(1);
}

importCSV(csvFile).catch(error => {
  console.error('Import failed:', error);
  process.exit(1);
});

// SETUP HELPER - Run this to organize all files into proper Next.js structure
// This file contains instructions to manually move files since file system access is limited

const fs = require('fs');
const path = require('path');

// Files to move and their destinations
const fileMapping = {
  // Pages - these need to be renamed from page_*.js to the proper pages directory
  'pages_index.js': 'pages/index.js',
  'page_study.js': 'pages/study.js',
  'page_new_session.js': 'pages/new-session.js',
  'page_edit_cards.js': 'pages/edit-cards.js',

  // API routes
  'api_subjects.js': 'pages/api/subjects.js',
  'api_cards.js': 'pages/api/cards.js',
  'api_user_stats.js': 'pages/api/user-stats.js',
  'api_study_review.js': 'pages/api/study-review.js',
  'api_study_session.js': 'pages/api/study-session.js',

  // Scripts
  'import_csv.js': 'scripts/import-csv.js',

  // Database
  'database.js': 'lib/db.js'
};

console.log('=== Flashcard App Setup Helper ===\n');
console.log('To complete the setup, run these commands:\n');

// Create directories first
const dirs = ['pages', 'pages/api', 'scripts', 'lib'];
dirs.forEach(dir => {
  console.log(`# Create directory (if not exists)`);
  console.log(`mkdir -p ${dir}\n`);
});

// Move files
console.log('# Move files to correct locations:');
Object.entries(fileMapping).forEach(([source, dest]) => {
  console.log(`move ${source} ${dest}`);
});

console.log('\n# Then run:');
console.log('npm install');
console.log('npm run dev');

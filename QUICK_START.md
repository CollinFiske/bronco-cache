# QUICK START GUIDE

## Prerequisites
- Node.js 18+
- npm

## Step 1: Set up the project structure

### On Windows (using PowerShell):
```powershell
powershell -ExecutionPolicy Bypass -File setup.ps1
```

### On Mac/Linux:
```bash
bash setup.sh
```

This script will:
- Create the necessary directories (pages, pages/api, lib, scripts, etc.)
- Move all source files to their correct locations

## Step 2: Install dependencies

```bash
npm install
```

This will install:
- Next.js
- React
- better-sqlite3 (SQLite database driver)

## Step 3: Start the development server

```bash
npm run dev
```

The app will be available at: **http://localhost:3000**

## Step 4 (Optional): Import cards from CSV

If you have existing flashcards in a CSV file:

```bash
npm run import-csv path/to/your/cards.csv
```

### CSV Format
Create a CSV file with this format (including header):
```
subject_name,question,answer,question_image,answer_image
Spanish,Hola,Hello,,
Spanish,Adiós,Goodbye,,
Math,2+2,4,,
Biology,What is photosynthesis?,Process of converting light to energy,,
```

## File Organization After Setup

```
.
├── pages/
│   ├── api/
│   │   ├── subjects.js
│   │   ├── cards.js
│   │   ├── user-stats.js
│   │   ├── study-review.js
│   │   └── study-session.js
│   ├── index.js (Home page)
│   ├── study.js (Study session page)
│   ├── new-session.js (Subject selection page)
│   └── edit-cards.js (Card management page)
├── lib/
│   └── db.js (Database initialization)
├── scripts/
│   └── import-csv.js (CSV import utility)
├── public/
├── database.js (before setup - move to lib/db.js)
├── package.json
├── next.config.js
└── vercel.json
```

## Features to Try

### 1. Create a Subject
- Go to "Edit Cards"
- Click "+ Add Subject"
- Enter a subject name
- Click "Add"

### 2. Add Cards
- Select a subject
- Click "+ Add Card"
- Enter question and answer
- Optionally add image URLs
- Click "Add Card"

### 3. Start a Study Session
- Go to "Start New Session"
- Select one or more subjects
- Click "Start Session"
- Study the cards by clicking to flip
- Rate difficulty (Again/Hard/Good/Easy)

### 4. View Statistics
- Homepage shows "Cards Studied Today" and "Last Study Session"
- Statistics update as you study

## Troubleshooting

### "Module not found" errors after setup
- Ensure all files were moved correctly
- Run `npm install` again
- Restart the dev server with `npm run dev`

### Database errors
- The database file (flashcards.db) is created automatically
- If corrupted, delete flashcards.db and restart
- A new database will be created on next run

### CSV import not working
- Check CSV file format (comma-separated, with headers)
- Subject names must match exactly
- Ensure no extra whitespace in subject names

### Cannot delete subject
- All cards must be deleted first
- Edit cards, delete cards from the subject
- Then delete the subject

## Development Notes

- **Database**: SQLite3, stored as `flashcards.db` in project root
- **Algorithm**: SM-2 Spaced Repetition for scheduling reviews
- **Styling**: Minimal CSS for basic HTML look
- **Backend**: Next.js API routes (serverless)
- **Frontend**: React with hooks

## Building for Production

```bash
npm run build
npm run start
```

## Deploying to Vercel

1. Push your code to GitHub
2. Go to https://vercel.com
3. Import your GitHub repository
4. Deploy (configuration is in vercel.json)

The app will work on Vercel's free tier!

## Getting Help

- Check the README.md for detailed API documentation
- Review individual file headers for implementation details
- See SETUP.js for file movement instructions if setup.ps1/sh doesn't work

---

**You're ready to go! Start with "npm run dev" and visit http://localhost:3000**

# Flashcard Study App

A modern flashcard study application built with Next.js and SQLite3, deployable on Vercel's free tier.

## Features

- **Study Sessions**: Review cards with spaced repetition algorithm (SM-2)
- **Card Management**: Create, edit, and delete flashcards with images
- **Subject Organization**: Organize cards by subjects
- **Daily Tracking**: Track cards studied each day
- **CSV Import**: Bulk import cards from CSV files
- **Minimal UI**: Basic HTML styling with no external UI libraries

## Tech Stack

- **Frontend**: Next.js + React
- **Database**: SQLite3 (better-sqlite3)
- **Hosting**: Vercel (free tier compatible)
- **Styling**: Minimal CSS (basic HTML look)

## Installation

1. Clone the repository:
```bash
git clone <repo-url>
cd agents-flashcard-study-app
```

2. Install dependencies:
```bash
npm install
```

3. Initialize the database:
The database will be automatically initialized on first run. If you want to manually initialize:
```bash
npm run db:init
```

## Usage

### Development

Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

## Features Guide

### Homepage
- View cards studied today
- Check last study session time
- Quick access to: Resume Session, Start New Session, Edit Cards

### Study Session
- Select subjects to study
- Review cards with question/answer format
- Flip cards to reveal answers with images (if available)
- Rate difficulty (Again, Hard, Good, Easy)
- Automatic spaced repetition scheduling

### Edit Cards
- Create new subjects
- Add cards with questions, answers, and optional images
- Edit or delete existing cards
- Manage subjects
- Preview all cards in a subject

### CSV Import

Import cards in bulk using a CSV file:

```bash
npm run import-csv path/to/cards.csv
```

**CSV Format** (with header):
```
subject_name,question,answer,question_image,answer_image
Spanish,Hola,Hello,https://example.com/hola.jpg,
Spanish,Adiós,Goodbye,,
Biology,What is photosynthesis?,The process by which plants convert light into chemical energy,,
```

## API Routes

### Subjects (`/api/subjects`)
- `GET` - List all subjects
- `POST` - Create new subject
- `PUT` - Update subject (requires id query param)
- `DELETE` - Delete subject (requires id query param)

### Cards (`/api/cards`)
- `GET` - Get cards (optionally filtered by subject_id or due for review)
- `POST` - Create new card
- `PUT` - Update card (requires id query param)
- `DELETE` - Delete card (requires id query param)

### Study (`/api/study-session`)
- `POST` - Start a new study session with selected subjects
- `GET` - Get current session cards

### Study Review (`/api/study-review`)
- `POST` - Submit card review and update spaced repetition

### User Stats (`/api/user-stats`)
- `GET` - Get cards studied today and last study time

## Database Schema

### subjects
- `id` - Auto-incrementing primary key
- `name` - Subject name
- `description` - Optional description
- `created_at` - Timestamp

### cards
- `id` - Auto-incrementing primary key
- `subject_id` - Foreign key to subjects
- `question` - Card question
- `question_image` - Optional question image URL
- `answer` - Card answer
- `answer_image` - Optional answer image URL
- `ease_factor` - Spaced repetition ease factor (SM-2)
- `interval_days` - Days until next review
- `next_review_date` - Next scheduled review date
- `repetitions` - Number of times reviewed
- `created_at` - Timestamp

### users
- `id` - Auto-incrementing primary key
- `username` - Username
- `current_card_id` - Current card being studied
- `updated_at` - Timestamp

### dates
- `day` - Date (primary key)
- `cards_studied` - Number of cards studied that day

## Spaced Repetition Algorithm

This app uses the SM-2 algorithm for spaced repetition:

- **Again (1)**: Card will be reviewed in 1 day
- **Hard (2)**: Interval multiplied by ease factor, minimum 3 days
- **Good (3)**: For first review: 3 days; thereafter: multiplied by ease factor
- **Easy (4)**: Interval multiplied by ease factor + 1 day

Ease factor is adjusted based on performance (minimum 1.3).

## Development Notes

- Database file: `flashcards.db`
- All API routes are in `pages/api/`
- Frontend pages are in `pages/`
- Database initialization happens automatically on server startup
- Single user system (default_user) for simplicity on free tier

## Deployment

### Vercel

This app is configured to run on Vercel's free tier:

1. Push to GitHub
2. Import repository to Vercel
3. Deploy (no additional configuration needed)

**Note**: The SQLite database file persists in the project root and will be recreated on each deployment.

## Troubleshooting

### Database file not found
The database file (`flashcards.db`) is created automatically on first run.

### Import fails
Ensure your CSV file has the correct format with headers and proper comma separation.

### Cards not appearing after import
Verify the subject name matches exactly (case-sensitive).

## Future Enhancements

- User authentication
- Multiple users with separate card collections
- Categories and tags
- Advanced statistics and charts
- Mobile app version
- Deck sharing
- Custom image uploads (instead of URLs)

## License

MIT

## Author

Built as a study aid application.

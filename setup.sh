#!/bin/bash
# Project setup script for Windows users
# Run this script to set up the project structure

echo "Setting up Flashcard Study App..."

# Create directory structure
echo "Creating directories..."
mkdir -p pages/api
mkdir -p lib  
mkdir -p scripts
mkdir -p public
mkdir -p styles

echo "Directories created!"
echo ""
echo "Next steps:"
echo "1. Move API files from root to pages/api:"
echo "   - api_subjects.js -> pages/api/subjects.js"
echo "   - api_cards.js -> pages/api/cards.js"
echo "   - api_user_stats.js -> pages/api/user-stats.js"
echo "   - api_study_review.js -> pages/api/study-review.js"
echo "   - api_study_session.js -> pages/api/study-session.js"
echo ""
echo "2. Move page files to pages directory:"
echo "   - pages_index.js -> pages/index.js"
echo "   - page_study.js -> pages/study.js"
echo "   - page_new_session.js -> pages/new-session.js"
echo "   - page_edit_cards.js -> pages/edit-cards.js"
echo ""
echo "3. Move other files:"
echo "   - database.js -> lib/db.js"
echo "   - import_csv.js -> scripts/import-csv.js"
echo ""
echo "4. Run: npm install"
echo "5. Run: npm run dev"

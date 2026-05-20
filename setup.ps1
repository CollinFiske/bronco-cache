# Windows setup script for Flashcard Study App
# Run: powershell -ExecutionPolicy Bypass -File setup.ps1

Write-Host "=== Setting up Flashcard Study App ===" -ForegroundColor Green
Write-Host ""

# Create directories
$dirs = @('pages', 'pages\api', 'lib', 'scripts', 'public', 'styles')

foreach ($dir in $dirs) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir | Out-Null
        Write-Host "✓ Created $dir"
    }
}

Write-Host ""
Write-Host "Directory structure created!" -ForegroundColor Green
Write-Host ""

# File mappings
$files = @{
    'pages_index.js' = 'pages\index.js'
    'page_study.js' = 'pages\study.js'
    'page_new_session.js' = 'pages\new-session.js'
    'page_edit_cards.js' = 'pages\edit-cards.js'
    'api_subjects.js' = 'pages\api\subjects.js'
    'api_cards.js' = 'pages\api\cards.js'
    'api_user_stats.js' = 'pages\api\user-stats.js'
    'api_study_review.js' = 'pages\api\study-review.js'
    'api_study_session.js' = 'pages\api\study-session.js'
    'database.js' = 'lib\db.js'
    'import_csv.js' = 'scripts\import-csv.js'
}

Write-Host "Moving files to correct locations..."
foreach ($source in $files.Keys) {
    $dest = $files[$source]
    if (Test-Path $source) {
        Move-Item -Path $source -Destination $dest -Force
        Write-Host "✓ Moved $source -> $dest"
    }
}

Write-Host ""
Write-Host "Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:"
Write-Host "1. npm install"
Write-Host "2. npm run dev"
Write-Host ""
Write-Host "Then open: http://localhost:3000"

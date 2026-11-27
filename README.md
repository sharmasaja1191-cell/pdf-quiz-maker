# PDF Quiz Maker

Mobile-first Hindi/English PDF-to-Quiz application.

## Hosting

This repository is deployed to GitHub Pages using the GitHub Actions workflow in `.github/workflows/pages.yml`.

## Backend

- Supabase project: connected for authentication, database, student attempts, and private PDF storage.
- Quiz generation: Google Gemini API key is entered by the teacher in the app session; do not commit API keys.

## Notes

Use searchable PDFs for text extraction. Image-only/scanned PDFs need OCR support, which is not yet included.

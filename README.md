# Northstar — College & Study Hub

Responsive multi-account admissions and study workspace built with Next.js, Neon Postgres and Vercel.

## Included
- Email/password registration and login; each account has separate tracker data and file ownership.
- Applications, scholarship deadlines, document checklist, review schedule, tasks and study tools.
- Create named manual flashcard decks, add cards, and flip/review them; AI-generated flashcards and quizzes remain available.
- Mobile-friendly collapsible navigation and responsive layouts.
- Northstar SVG favicon, dark/light theme, PWA shell.
- Drag/drop file upload UI for PDF, DOC/DOCX, JPG/PNG, max 8 MB each.
- Public admissions update checker and daily scheduled update endpoint.

## Environment variables
Required: `DATABASE_URL`, `SESSION_SECRET` (random, at least 32 characters), `CRON_SECRET` (random, at least 32 characters). Optional AI/search variables: `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `TAVILY_API_KEY`, `NEXT_PUBLIC_APP_URL`. `SITE_PASSWORD` is no longer used.

## Deploy
Push this project folder to GitHub, import it into Vercel, set the environment variables, then deploy. Database tables are created/migrated automatically on the first authenticated request. Share the deployed URL; friends can create their own accounts.

## Security and privacy
Passwords are stored as salted scrypt hashes. Sessions use signed HTTP-only cookies. Tracker rows and uploaded files are scoped to the authenticated user. Do not commit `.env` files or share secrets. The daily admissions updates feed is shared/public; personal tracker records are isolated.

## Notes
File uploads are stored in Neon as base64 in this MVP; for larger-scale use, move them to object storage. The PWA shell may load offline, but authenticated data, AI and updates require internet. Facebook posts are only included when publicly accessible/indexed.


## Fresh setup notes

- Run `npm install` from this project directory.
- Do not run `npm audit fix --force`; it can upgrade Next.js across a major version.
- The RSS feed parser skips non-feed responses by returning from that feed callback.
- `next.config.ts` sets the Turbopack root to the project directory.

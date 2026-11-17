# Northstar

A personal command center for Filipino senior high school students heading to college: applications, entrance exams,
scholarships, documents, deadlines, tasks, review, flashcards, quizzes, an AI study assistant, and a daily feed of
official admissions updates.

Built with Next.js 16 (App Router, server actions), TypeScript, Tailwind CSS 4, Drizzle ORM on Neon Postgres, Vercel
Blob (private) and Vercel Cron. See [HANDOFF.md](HANDOFF.md) for the current state and [CONTEXT.md](CONTEXT.md) for architecture, schema and decisions.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in DATABASE_URL, SESSION_SECRET, CRON_SECRET
npm run db:migrate           # creates/updates tables
npm run dev                  # http://localhost:3000
```

Use a Neon **branch** for local work, never the production branch.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run typecheck` | Strict TypeScript check |
| `npm run test:ai` | Offline test of the AI client against a fake provider (no key needed) |
| `npm run db:generate` | Generate a migration after editing `lib/db/schema.ts` |
| `npm run db:migrate` | Apply pending migrations to `DATABASE_URL` |

## Deploy

Vercel runs `npm run vercel-build`, which applies migrations and then builds. Set the variables in `.env.example` in the
Vercel project. Optional integrations (AI, search, storage, email) can be added later; the related screens explain what
is missing instead of failing.

## Security notes

- Passwords: salted scrypt. Sessions: signed, HTTP-only cookies that are invalidated when the password changes.
- Every query and server action filters by the signed-in user's id on the server; the proxy only redirects.
- Documents live in a private Blob store and are streamed only through an owner-checked route.
- Rate limits on sign-in, sign-up, password reset and AI generation.
- Never commit `.env*` files (they are git-ignored).

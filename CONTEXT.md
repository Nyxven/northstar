# Northstar: technical context

Last updated: 2026-11-18. New here? Start with [HANDOFF.md](HANDOFF.md). Keep this file current when architecture, schema or integrations change.

## Architecture

- **Next.js 16 App Router**, React 19, server components for every page. Mutations are **server actions**
  (`lib/actions/*`) wrapped in `authed()` (`lib/action.ts`), which re-reads the session, validates input with zod,
  and returns `{ ok, data | error }` instead of throwing.
- **Route groups:** `app/(auth)` (login, signup, password reset), `app/onboarding`, `app/(app)` (the signed-in app,
  wrapped by `AppShell` and `TimerProvider`). `app/page.tsx` is the public landing page.
- **`proxy.ts`** (Next 16's middleware) only redirects based on a valid session cookie. It is not the security
  boundary: `lib/auth/guard.ts` re-checks the user in the database on every request.
- **API routes** exist only where server actions do not fit: streaming chat (`/api/assistant`), the streaming
  whiteboard (`/api/whiteboard`), AI generation (`/api/ai/[task]`: quiz, flashcards, explain, updates, practice,
  gradePractice, plan, planActivity; same `authed()` functions as the actions, called from the
  client via `runAiTask()` in `lib/ai-task.ts`, with a 300 s limit), file upload tokens and owner-checked downloads
  (`/api/documents/*`), PDF text extraction (`/api/ai/extract`), the cron job (`/api/cron/daily`), and generated icons
  (`/icons/[size]`).
- **AI streaming (`lib/ai.ts`):** a `ReadableStream` `pull()` must enqueue something or keep reading; returning empty
  after a keep-alive or partial line leaves the reader waiting forever (the cause of the November 2026 hangs). Timeouts
  are plain timers raced against every read, a stall (12 s without text) moves to the next model, and answers are
  capped at 100k characters. `npm run test:ai` (`scripts/test-ai.mts`) checks all of this offline against a fake provider.
- **Design system:** CSS tokens in `app/globals.css` (dark default, full light theme), primitives in `components/ui`.
  Theme preference is stored in `localStorage`; an inline script applies it before paint (system theme on first visit).

## Stack

Next.js 16.4, React 19.3, TypeScript 5.9 (strict, `noUncheckedIndexedAccess`), Tailwind CSS 4, Radix primitives
(`radix-ui`), lucide icons, Drizzle ORM 0.45 + `@neondatabase/serverless` (HTTP driver), zod 4, jose (JWT sessions),
`@vercel/blob` (private store), unpdf (PDF text). Fonts: Geist (UI) and Instrument Serif (accents).

## Database (Neon Postgres, project `northstar` / `bold-art-96623567`)

Schema in `lib/db/schema.ts`, SQL migrations in `drizzle/`, applied by `scripts/migrate.ts` (runs in `vercel-build`).

| Table | Purpose |
| --- | --- |
| `users`, `profiles` | Account and preferences (one profile row per user: onboarding answers, timezone, goals, Pomodoro and notification settings, custom statuses) |
| `password_reset_tokens`, `rate_limits` | Hashed one-time reset tokens; fixed-window counters |
| `applications` | Colleges, CETs, scholarships and other opportunities (`category`); scholarship fields nullable |
| `requirements` | Checklist items per application, with status and optional linked document |
| `documents` | Metadata for files in private Blob storage; `uploaded_at` set only after the upload is confirmed |
| `tasks`, `calendar_events` | To-dos (with recurrence and `remind_days`: null on the day, -1 never) and user-created calendar entries |
| `study_subjects`, `study_topics`, `study_sessions` | Review structure and time log. `local_date` is the student's own calendar day |
| `flashcard_decks`, `flashcards`, `flashcard_reviews` | Decks, cards with SM-2 state, review history |
| `whiteboards` | Saved whiteboard lessons; `sections` (jsonb) holds each question and the steps Lumi wrote |
| `study_plans`, `study_plan_items` | Plans (topics with mastery 0 to 3) and their dated activities (`kind`, `link` once created, `done_at`) |
| `practice_tests`, `practice_questions`, `practice_attempts` | Mock exams (optional `plan_id`), questions with answer key and rubric (sent to the browser only after the first attempt), graded attempts with per-question points and feedback |
| `quizzes`, `quiz_questions`, `quiz_attempts` | Generated quizzes, answer keys (server only), graded attempts |
| `ai_conversations`, `ai_messages` | Assistant chat history |
| `announcements`, `saved_announcements`, `monitor_runs` | Shared updates feed, per-user read/saved state, run log |
| `notifications` | In-app reminders, unique per `(user_id, dedupe_key)`; `pushed_at` once sent to devices |
| `admission_periods` | Shared: the current application period per catalog school or scholarship (`source_key`), with dated milestones and the sentence quoted for each, found by the daily deadline tracker |
| `review_progress` | The student's status, note and own link per review topic (built-in topics keyed `track/subject/section/topic`; added ones `custom:<uuid>`) |
| `push_subscriptions` | Browsers and installed apps that accepted push notifications (endpoint and keys) |

Every user-owned row has `user_id` with `ON DELETE CASCADE`. **Authorization:** Neon has no row-level security here,
so every query in `lib/` and `lib/actions/` filters by `user_id = <session user>`. Keep it that way for new code.

**Legacy data:** the first version's tables (`northstar_users`, `northstar_state`, `northstar_files`,
`northstar_updates`) are left untouched. Migration `0001_legacy_accounts.sql` copies legacy accounts into `users`
with the same password hashes, so they can still sign in (they go through onboarding). The legacy display name was a
placeholder ("felicity") on every account, so it is not carried over (`0003_clear_legacy_names.sql` clears it for
migrated accounts that had not finished onboarding). The legacy single-user
`northstar_state` row (id `owner`, no user) was not migrated because it belongs to no account. A full copy of the
production database before the rebuild is on Neon branch `backup-pre-rebuild-2026-11-17` (`br-purple-bread-b3jtva6l`).

## Features (where to look)

| Feature | Code |
| --- | --- |
| Auth, sessions, reset, password change, account deletion | `lib/auth/*`, `lib/actions/auth.ts`, `components/auth/forms.tsx` |
| Onboarding (one question per page) | `components/onboarding/flow.tsx`, `completeOnboarding` in `lib/actions/profile.ts` |
| Dashboard | `app/(app)/dashboard`, `lib/dashboard.ts` |
| Applications, CETs, scholarships | `components/applications/*`, `lib/admissions.ts`, `lib/actions/applications.ts`, `lib/catalog.ts` |
| Deadline tracker (application periods, closing soon) | `lib/tracker.ts` (daily run), `lib/periods.ts` (matching, status, hand-checked seed), `app/(app)/applications/tracker`, `components/applications/tracker.tsx` |
| Documents | `components/documents/manager.tsx`, `lib/actions/documents.ts`, `lib/storage.ts`, `app/api/documents/*` |
| Calendar, tasks | `components/calendar/*`, `components/tasks/*`, `lib/planner.ts` |
| Study tracker, streaks | `components/study/tracker.tsx`, `lib/study.ts` |
| Pomodoro | `components/timer/*` (state persisted as an absolute end time in `localStorage`) |
| Flashcards + spaced repetition | `components/flashcards/*`, `lib/srs.ts`, `lib/actions/flashcards.ts` |
| Quizlet-style set editor and study modes (Learn, Test, Match) | `components/flashcards/set-editor.tsx`, `learn.tsx`, `test.tsx`, `match.tsx`, `lib/study-modes.ts`, `saveSet` in `lib/actions/flashcards.ts` |
| Quizzes | `components/quizzes/*`, `lib/actions/quizzes.ts` |
| Whiteboard (Lumi explains out loud while writing) | `app/api/whiteboard/route.ts`, `lib/whiteboard.ts` (format and parser), `components/whiteboard/*` |
| Practice tests (timed mock exams, AI grading) | `lib/actions/practice.ts`, `lib/practice.ts`, `components/practice/*` |
| Study plans (day-by-day, mastery per topic) | `lib/actions/plans.ts`, `lib/plans.ts`, `components/plans/*` |
| AI assistant | `app/api/assistant/route.ts`, `components/assistant/*`, `lib/ai.ts` |
| Updates monitor | `lib/monitor.ts`, `components/updates/feed.tsx`, `app/api/cron/daily/route.ts` |
| Notifications and reminders | `lib/reminders.ts` (14d/7d/48h for dates, per-task reminders, overdue; idempotent), `components/shell/reminder-popup.tsx` |
| Review tracker, mock exams from sheets, abstract reasoning practice | `lib/review.ts`, `lib/review-upcat.ts`, `lib/abstract-reasoning.ts`, `lib/actions/review.ts`, `components/review/*`, `app/(app)/review` |
| Reviewer PDFs (one per subject) | Sources and build in `reviewers/` (`src/<slug>/*.md`, `build.mjs`, `pdf_tools.py`); output `public/reviewers/*.pdf`; list `lib/reviewers.json`; shelf `components/review/reviewers.tsx` |
| Push notifications | `lib/push.ts`, `lib/actions/push.ts`, `components/shell/push-toggle.tsx`, `push` handlers in `public/sw.js` |
| PWA | `app/manifest.ts`, `public/sw.js`, `app/icons/[size]`, `app/offline`, `components/shell/install-prompt.tsx` |

**Streak rule:** a day counts at 10+ minutes; days not in the student's chosen study days never break a streak; today
never breaks it until it ends. Colour scales cap at the daily goal so longer study is not rewarded visually.

## Environment variables

See `.env.example`. Required: `DATABASE_URL`, `SESSION_SECRET`, `CRON_SECRET`. Optional: `AI_API_KEY`, `AI_BASE_URL`,
`AI_MODEL`, `AI_VISION_MODEL`, `TAVILY_API_KEY`, `MONITOR_SOURCES_PER_RUN`, `TRACKER_SOURCES_PER_RUN`, `BLOB_READ_WRITE_TOKEN`,
`RESEND_API_KEY`, `EMAIL_FROM`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `NEXT_PUBLIC_APP_URL`. Validated lazily in `lib/env.ts`; `integrations()` reports which optional features are live.

## Integrations and their status

| Integration | Status (2026-11-18) |
| --- | --- |
| Neon Postgres | Connected. Development and `rebuild` previews use branch `dev-rebuild` (`br-curly-violet-b31w5zmp`) via a branch-scoped preview `DATABASE_URL`. Production branch untouched. |
| Vercel project `northstar` (team GabAI) | Exists with `DATABASE_URL`, `SESSION_SECRET`, `CRON_SECRET`, `AI_*`, `TAVILY_API_KEY` set for production and preview. Values not read. |
| Vercel Blob (private) | Store `northstar-documents` (`store_Oe4Qzh8hrDsoJuBk`, sin1, private) connected; `BLOB_READ_WRITE_TOKEN` set for all environments. Tested on the preview: upload, owner-checked download and text extraction work; direct storage access returns 403. |
| AI provider (OpenRouter) | Key is valid. `AI_MODEL` = `google/gemma-4-31b-it:free,google/gemma-4-26b-a4b-it:free,mistralai/mistral-small-3.2-24b-instruct,openai/gpt-oss-120b`. The free Gemma models are served by Google AI Studio, which is often rate-limited upstream (on 2026-11-17 even paid Gemini Flash Lite was), so the paid fallbacks deliberately run on other providers. `lib/ai.ts` gives each model 15 s to start answering, skips rate-limited or stalled models for 60 s, disables hidden reasoning, and asks OpenRouter for the highest-throughput provider. Verified on the preview on 2026-11-18: assistant first text in about 2 s, a 10-question quiz in about 10 s, 8 flashcards in about 3 s. The owner caps OpenRouter spend at $2. |
| Tavily | Working on the preview: a manual check searched 10 official sources and found 35 candidates. Without AI, a keyword filter (`lib/monitor-filter.ts`) decides relevance. |
| Resend email | Not configured. Password reset by email and digests are disabled with a clear message. |

## Admissions monitoring: decisions

- Search official domains per institution/provider with Tavily (`include_domains`), rotating sources so each day costs
  `MONITOR_SOURCES_PER_RUN + 2` searches. Two broader news searches catch other sources.
- Dedupe by SHA-256 of the normalised URL. Known items only refresh `last_verified_at`.
- LLM extraction is constrained: a deadline is stored only if the exact sentence stating it appears verbatim in the
  source text (`evidenceHolds`). Non-official sources are labelled "unverified".
- **Facebook is not fetched.** Most content requires login and Meta's terms forbid automated collection; the Page
  Public Content Access API requires app review and business verification. Public posts appear only if a search
  engine indexed them, labelled "Social post, unverified". Alternatives: official websites and `.gov.ph` pages.
- `lib/catalog.ts` holds names and official links only. The one exception to "no hard-coded dates" is
  `SEED_PERIODS` in `lib/periods.ts`: application periods checked by hand on 2026-11-24, each with its source and
  quoted sentence, so the app shows real dates before the first tracker run. Any period the tracker stores replaces
  the seed for that school.
- **Deadline tracker** (`lib/tracker.ts`): daily, each catalog school or scholarship's own domain is searched with
  page text included; the AI returns dates with a quoted sentence each, and a date is kept only if that sentence is
  in the page and states that day and month (`evidenceStates`). Within one cycle a deadline only moves later, so an
  older page cannot undo an extension. Open, closing and unannounced periods are checked daily; closed and all-year
  ones every third day; `TRACKER_SOURCES_PER_RUN` (default 12) caps the searches per run.
- **Followed Facebook group:** `SOCIAL_SOURCES` in `lib/monitor.ts` lists KOLEHIYO UPDATES
  (`facebook.com/groups/kolehiyoupdates2025`). It is searched daily (posts indexed in the past week) and posts are
  stored as social and unverified, only when the AI judges them a concrete admissions update, never personal
  questions, and without names of private individuals.

## Deployment

1. Ensure the Vercel env vars above exist (production and preview).
2. Push to GitHub. Vercel builds with `npm run vercel-build` = migrations + `next build`.
3. Migrations are additive. Production builds migrate the production database; `rebuild` previews use a
   branch-scoped `DATABASE_URL` for `dev-rebuild`. Previews of any other branch would fall back to the production
   `DATABASE_URL`, so add a branch-scoped value before pushing a new long-lived branch.
4. Functions run in `sin1` (Singapore), next to the Neon database (`vercel.json` `regions`).
5. Cron: `vercel.json` schedules `/api/cron/daily` at 22:00 UTC (06:00 Philippine time). Change the schedule there.

## Completed

**Live since 2026-11-17** at https://northstar-tracker.vercel.app (`main`, region sin1). Production migrations are
applied; the 3 legacy accounts were copied into `users`/`profiles`; legacy tables are untouched. Backups: Neon branches
`backup-pre-rebuild-2026-11-17` and `backup-before-go-live-2026-11-17` (`br-patient-pond-b3vvzvo7`). To roll back,
promote the previous Vercel deployment `dpl_3QTfA3i5xx4jukXCzUJ266s3H1nJ` (the old code ignores the new tables).

Phases 0 to 5 (audit and backup; foundation; admissions; study tools; AI and monitoring; PWA and polish) are
implemented, type-checked, production-built, and smoke-tested locally against the `dev-rebuild` database branch.

## Remaining / next steps

See "Open items" in [HANDOFF.md](HANDOFF.md): email (Resend), the Blob token's Vercel warning, optional key
rotation, end-to-end tests, and the unmigrated single-user row from the first version.

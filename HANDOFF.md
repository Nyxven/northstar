# Northstar: handoff

Last updated: 2026-11-18. Read this first, then [CONTEXT.md](CONTEXT.md) (architecture, schema, decisions) and
[README.md](README.md) (running locally). No secrets are in this file or anywhere in the repository.

## Where things stand

- **Live:** https://northstar-tracker.vercel.app, built from `main`. Functions run in `sin1` (Singapore), next to the
  database.
- **Branches:** work happens on `rebuild` and is fast-forwarded (or merged) into `main` to deploy. Pull request
  `Nyxven/northstar#1` (rebuild → main) was merged by the owner; `rebuild` already contains that merge.
- **Everything in the original rebuild brief is built and deployed.** Verified on 2026-11-17/18:
  - sign-up, onboarding and dashboard
  - applications, documents (private storage), tasks, calendar, study tracker, timer
  - flashcards, AI quiz and flashcard generation, assistant
  - updates monitor, PWA
- **Users:** 3 accounts migrated from the first version.
  - One finished onboarding (display name "Raven").
  - Two have not finished onboarding yet. Their placeholder name was cleared, so they choose a name on first sign-in.
- **Greeting:** a display name of exactly "Felicity" is greeted as "Feli :)" (`greetingName` in `lib/constants.ts`).

## Brand

- **Icon:** an eight-point north star (longest ray points north) glowing on a night-sky gradient.
  - Sources: `app/icon.svg` (favicon), `public/northstar.svg`, `lib/brand-icon.tsx` (PNG app icons and the Apple icon)
    and `STAR_PATH` in `components/ui/logo.tsx` (in-app mark).
  - After changing icons, bump `VERSION` in `public/sw.js` so installed apps refresh their cached copy.
- **Mascot:** Lumi, an original star spirit (`components/ui/mascot.tsx`), with moods `idle`, `thinking`, `happy` and
  `oops`. It appears in the assistant (avatar and welcome), onboarding, the dashboard greeting (a short
  message chosen in `app/(app)/dashboard/page.tsx`), quiz results, the end of a flashcard session, the main empty
  screens (`EmptyState`'s `mascot` prop), and the error, 404 and offline pages.
  - The owner asked for Marshadow, but that character belongs to Nintendo, Game Freak and The Pokémon Company and
    can't be used, so Lumi is original. Don't swap in licensed characters.
- **Assistant answers:** `components/assistant/markdown.tsx` renders callouts (`> **Tip:**`, `> **Watch out:**`,
  `> **Remember:**`, `> **Try it:**`), formula cards (a line that is only `inline code`), tables, numbered step badges
  and code blocks with copy buttons. The assistant prompt in `app/api/assistant/route.ts` tells the model to use them.

## Flashcards

- **Deck page** (`/flashcards/[id]`) opens with a flip-through viewer (`components/flashcards/card-viewer.tsx`):
  - click, tap or Space flips; the arrow keys, the arrow buttons or a swipe move between cards
  - shuffle, answers first, full screen and read aloud
  - "Track progress" sorts cards into Know and Still learning, then offers another round with only the cards still
    being learned
- **Card list:** below the viewer, a compact list shows every card with its answer. Clicking a row shows that card in
  the viewer.
- **Scheduling:** the viewer never changes spaced-repetition schedules; that stays in the Study session
  (`/flashcards/[id]/study`). It does record study time through `finishFlashcardSession`, but only once at least 45
  seconds have built up.
- **Settings:** viewer settings live only in the browser's localStorage.

## Infrastructure (IDs only)

| Service | What | IDs |
| --- | --- | --- |
| GitHub | Repository | `Nyxven/northstar` |
| Vercel | Project `northstar`, team slug `gabaii` | `prj_FVzqDl8l48QCbujX2FakZ4saNq0h` |
| Vercel | Private Blob store `northstar-documents` | `store_Oe4Qzh8hrDsoJuBk` |
| Neon | Project `northstar` | `bold-art-96623567` |
| Neon | Production = default branch | |
| Neon | Dev and `rebuild` previews: `dev-rebuild` | `br-curly-violet-b31w5zmp` |
| Neon | Backup before the rebuild | `backup-pre-rebuild-2026-11-17` |
| Neon | Backup before go-live | `backup-before-go-live-2026-11-17` (`br-patient-pond-b3vvzvo7`) |
| OpenRouter | AI provider | Owner caps spend at $2 |
| Tavily | Web search for the updates monitor | |
| Resend | Email | Not set up |

**Environment variables** live in Vercel; names and meanings are in `.env.example`. Only `AI_MODEL` has two copies:
one for production and preview, and one scoped to the `rebuild` preview branch. Change both together. The `rebuild`
preview also has its own `DATABASE_URL` pointing at `dev-rebuild`, so previews never touch production data.
`.env.local` (git-ignored) points local development at `dev-rebuild` and holds a QA test account.

## AI: what to know before touching it

- **Model order:** `AI_MODEL` lists the models to try, in order:
  1. `google/gemma-4-31b-it:free`
  2. `google/gemma-4-26b-a4b-it:free`
  3. `mistralai/mistral-small-3.2-24b-instruct` (paid)
  4. `openai/gpt-oss-120b` (paid)
- **Why paid fallbacks:** the free Gemma models are served by Google AI Studio and are rate-limited most of the time.
  The paid fallbacks deliberately run on non-Google providers. A quiz costs well under $0.001.
- **Where it runs:** AI generation goes through `/api/ai/[task]`, called with `runAiTask()` from the client. The chat
  uses `/api/assistant`.
- **The bug that caused the November hangs:** a `ReadableStream` `pull()` in `lib/ai.ts` that enqueues nothing is never
  called again, so returning after a keep-alive or a partial line left requests hanging until the platform limit.
  `streamCompletion` now loops until it has text.
- **Test before and after editing `lib/ai.ts`:** run `npm run test:ai`. It is offline, needs no API key, and covers
  rate limits, slow starts, stalls, split packets, endless output and deadlines.
- **Diagnosing problems:** Vercel runtime logs show `AI answering with <model> after N ms`, `AI finished`, `AI stopped
  (...)` and provider errors for every request.

## Open items (owner's call)

1. **Email (Resend):** needed for password-reset emails and digests. Without it, "forgot password" explains that email
   is not set up.
2. **`BLOB_READ_WRITE_TOKEN` shows "Needs Attention" in Vercel.** It is stored as a readable "encrypted" variable.
   Optionally re-create it as "Sensitive".
3. **Rotate keys if they were ever shared.** The current keys work; rotating is about hygiene only.
4. **Automated end-to-end tests:** none yet beyond `npm run test:ai` and `npm run typecheck`. Playwright for auth,
   account isolation and the core flows would be the next step.
5. **Old data from the first version:** the single-user tracker row (`northstar_state`, id `owner`) belonged to no
   account and was not migrated. It is still in the old tables if anyone wants it imported into an account.

## Checks to run after any change

```bash
npm run typecheck
```

```bash
npm run test:ai
```

```bash
npm run build
```

After deploying, check that `/`, `/login`, `/manifest.webmanifest` and `/sw.js` return 200. Signed out, `/dashboard`
should redirect to `/login`, and `/api/cron/daily` and `/api/assistant` should return 401.

## Rolling back

- **Code:** in Vercel, promote an earlier production deployment. Migrations are additive, so older builds keep
  working.
- **Database:** restore from one of the Neon backup branches above. Take a new backup branch first.

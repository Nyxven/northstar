# Northstar: handoff

Last updated: 2026-11-24. Read this first, then [CONTEXT.md](CONTEXT.md) (architecture, schema, decisions) and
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
  - whiteboard lessons, practice tests and study plans (added 2026-11-18)
  - deadline tracker, KOLEHIYO UPDATES following, task reminders with push, Quizlet-style Learn, Test and Match
    (added 2026-11-24)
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

## Whiteboard, practice tests and study plans

These three work like the owner's reference app (Knowunity) but use Northstar's own design and Lumi. Don't copy
another app's branding or mascot.

- **Whiteboard** (`/whiteboard`): Lumi explains a question out loud while writing it on a board, step by step.
  - **Format:** the AI answers in JSON Lines: a header line, then one line per step with `say` (spoken) and `write`
    (board items: heading, label, text, math, list, table, icon, note, answer).
  - **Parsing:** `lib/whiteboard.ts` parses it on both the server and the board.
    - It repairs single-backslash LaTeX: `"\frac"` is a valid JSON escape, so the repair runs before every parse.
    - It copes with pretty-printed or fenced output and with partial lines while streaming.
  - **Rendering:** `components/whiteboard/math.tsx` draws a LaTeX subset in the handwriting fonts (Kalam and Caveat,
    in `app/(app)/whiteboard/fonts.ts`). Speech uses the browser's speech synthesis, so it costs nothing.
  - **Speech bubble:** Lumi speaks one sentence at a time (`splitSpeech` in `lib/whiteboard.ts`). The words appear in a
    bubble under Lumi's avatar, top right, not over the ask bar.
    - From the `lg` breakpoint the bubble is a right-hand column showing the whole step, with the current sentence
      highlighted. The board and ask bar shift left only when the screen is too narrow to fit both (`CLEAR_RAIL` in
      `board.tsx`).
    - On smaller screens it shows only the current sentence, and the board starts lower to leave room for it.
  - **Photos:** a photo of a problem goes only to models that accept images (`AI_VISION_MODEL`, or `AI_MODEL` minus
    text-only models such as `gpt-oss`). Photos are not stored.
  - **Overlay:** the board renders into `<body>` through a portal. The app shell wraps pages in a transformed element
    keyed by pathname, so a new board's id goes in `?board=` rather than the path, which would remount the page.
- **Practice tests** (`/practice`): timed mock exams mixing multiple choice, true/false, short answer and written
  questions.
  - **Grading:** objective questions are graded on the server. Written answers are graded by AI against a rubric,
    with partial credit and feedback.
  - **Failed grading:** nothing is saved and the answers stay in localStorage, so the student just resubmits.
  - **Answer key:** it reaches the browser only after the first attempt.
- **Study plans** (`/plans`): the AI picks topics and the order of activities (learn, flashcards, quiz, review,
  practice); `assignDates` in `lib/plans.ts` spreads them over the student's study days before the exam.
  - **Starting activities:** flashcards, quiz and practice create their deck, quiz or test on first start (the
    `planActivity` task) and keep the link. Learn opens the whiteboard; review opens the assistant with `?ask=`.
  - **Completion:** finishing an activity calls `markPlanItemDone` (whiteboard route, practice submit, quiz submit,
    the end of a deck, the first assistant answer). Scores set topic mastery.
  - **Missed days:** "Move missed activities" reschedules them.

## Deadline tracker, reminders and KOLEHIYO UPDATES

- **Deadline tracker** (`/applications/tracker`): the current AY 2027-2028 application period of every school and
  scholarship in the catalog, checked every morning on each school's own website (`lib/tracker.ts`).
  - **Evidence rule:** a date is kept only when the quoted sentence is found word for word in the page and states that
    date. Sources and quotes show on the tracker and on each application.
  - **Applications use tracked dates** wherever the student has not entered their own: the list, the cards, the
    calendar, the "Closing soon" strip, the dashboard and reminders. Matching an application to a school is by name,
    abbreviation or exam name (`matchSource` in `lib/periods.ts`). Scholarship entries at a school use its
    scholarship or financial-aid deadline.
  - **Seed:** `SEED_PERIODS` holds what was checked by hand on 2026-11-24 (UPCAT, USTET, ACET, DCAT, DOST-SEI, PUPCET,
    Mapúa). Ateneo, DLSU and DOST-SEI block automated reading, so their seed dates came from search excerpts and are
    labelled unconfirmed until the tracker confirms them.
- **KOLEHIYO UPDATES** (the Facebook group the owner follows): searched daily through Tavily, never fetched from
  Facebook. Posts show in Updates with a source filter, labelled unverified. Search engines index only some posts,
  sometimes a day or two late.
- **Task reminders:** each task has "Remind me" (on the day, 1, 2 or 3 days before, a week before, or never). Overdue
  tasks get one nudge. Reminders appear in the bell and as a pop-up when the app opens (`syncRemindersThrottled` in the
  app layout, at most every 20 minutes per user).
- **Push notifications:** turned on per device in Settings or from the prompt on Tasks. The daily job pushes the
  day's new reminders at about 6 AM Manila. Needs `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` in Vercel (see Open
  items); without them the switch explains that push isn't set up. iPhones need Northstar added to the Home Screen.

## Flashcards: Quizlet-style sets and modes

- **Set editor** (`/flashcards/new`, `/flashcards/[id]/edit`): title, description, numbered term and definition rows,
  Tab from the last definition adds a card, import from pasted text (tab, comma or custom separators), AI drafts,
  swap sides, reorder. `saveSet` saves the whole set at once; kept cards keep their review history.
- **Learn:** rounds of seven; a new card is multiple choice, then written once it's familiar; misses come back in the
  same round; long answers are mastered with a second multiple choice. Progress is per device (localStorage).
- **Test:** choose the number of questions, answer side and types (true/false, multiple choice, matching, written),
  then a graded review. Typed answers forgive case, accents, punctuation, articles and small typos.
- **Match:** six pairs, a running clock, one-second penalty per wrong pair, best time per device.
- The set page shows the mode row; the Quizzes page lists sets with Test, Learn and Match.

## Review tracker and abstract reasoning

- **Review tracker** (`/review`): every topic to review, organised like the owner's Google Sheets (subject, section,
  topic), each with a status (Haven't started, In progress, Needs review, Finished), its source and the student's own
  note and link. Coverage lives in code: `lib/review-upcat.ts` (UPCAT, from the owner's public sheet "UPCAT coverage
  based on The Maroon Bluebook 4th edition", 197 topics, each linked video checked on YouTube on 2026-12-04) and the
  abstract reasoning track in `lib/review.ts` (12 topics; every source opened and checked on 2026-12-04). Progress is
  in `review_progress` (one row per student and topic; topics the student adds are keyed `custom:<uuid>`).
- **Import from a sheet:** a Google Sheets link (only if shared "Anyone with the link"; only Google's CSV export URL
  built from the sheet ID is fetched) or pasted cells. Rows are read as topic, status, link; names are matched to the
  coverage, with aliases for names tidied here. Unmatched topics can be added under "From your sheet".
  Every tab of a shared sheet is read (xlsx export, parsed by `lib/xlsx.ts`). A sheet's "Haven't started" never undoes
  progress already recorded, so several sheets can be imported in turn.
- **Second source per topic:** the owner later shared a second UPCAT progress tracker (a creator's shared copy); its
  YouTube videos were added as extra sources on 63 topics (all checked). Its Google Drive mock exams are **not** in
  the shared coverage: the owner says the Drive copies are theirs, but the files are commercial reviewers marked not
  for redistribution, so they reach only the tracker of the student who imports the sheet (next point).
- **Mock exams from a sheet:** `parseSheetMocks` and `matchMocks` in `lib/review.ts` pick up Google Drive or Docs links
  in a column whose header mentions a mock, exam or test (the owner's MOCK EXAMINATION column), and rows named like
  "Mock Test for Mathematics". Each becomes the student's own topic (`custom:<uuid>`, `section_key` `_mocks`, named
  "<heading> mock exam") in the subject its name, or the tab title above it, points to; a "Mock exams" section shows
  in a subject only when it has some. Links already in the student's tracker are skipped, and so are topics already
  under "From your sheet", so overlapping sheets can be imported in turn. Imports respect the 500 added-topic cap.
  Checked against the owner's four sheets on 2026-12-10: 10 mock exams in each tracker that has them (math 4,
  science 4, language 1, reading 1); the other two sheets import exactly as before.
- **Reviewer PDFs** (`/reviewers/<slug>.pdf`, listed at the top of `/review` by `components/review/reviewers.tsx`): six
  original reviewers that start from elementary basics, with worked examples, practice with answers and a practice
  test each: Mathematics (117 pages), Science (105), English with a Filipino part (61), Reading Comprehension (33),
  Abstract Reasoning (34) and Logical Reasoning (36). Sources are Markdown in `reviewers/src/<slug>/`. Build with
  `cd reviewers && npm install && node build.mjs [slug ...]` (needs Edge or Chrome, and Python with `pypdf`): marked +
  KaTeX to HTML, two headless-browser prints so the contents page has real page numbers, bookmarks and metadata by
  `pdf_tools.py`, output to `public/reviewers/`, and `lib/reviewers.json` (pages and size) refreshed for the app;
  `node build.mjs --manifest` refreshes only the list. Abstract reasoning figures are SVG from
  `reviewers/src/abstract-reasoning/figures.mjs`, placed with `<!--fig:name-->`. The PDFs sit behind sign-in like
  the rest of the app (the proxy runs on them). `reviewers/` is excluded from `tsc`; `reviewers/build` is ignored.
- **Stale sessions:** a session cookie that is still signed but no longer matches an account (deleted, or password
  changed elsewhere) used to loop between `/dashboard` and `/login`. Pages now send it to `/login?expired=1`, where
  the proxy clears the cookie.
- **Abstract reasoning practice** (`/review/abstract`): figure series, matrices, odd one out, number and letter series,
  generated from rules in `lib/abstract-reasoning.ts` (no AI), so every answer is correct by construction and the
  explanation names the rule. Odd-one-out questions are rejected unless exactly one figure stands out on any visible
  property. A 30,000-question check found no bad questions. Rounds of ten log study time.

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
| Neon | Backup before the study tools migration | `backup-before-study-tools-2026-11-18` (`br-odd-bird-b3yojplx`) |
| Neon | Migration 0005 (trackers, push, task reminders) | Additive only; see the deploy note for its backup |
| Neon | Backup before the review tracker migration (0006, additive) | `backup-before-review-tracker-2026-12-04` (`br-bold-cherry-b3emp7p2`) |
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

0. **Push keys:** add `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` (Sensitive) and `VAPID_SUBJECT` (the app's https URL)
   to Vercel for production and preview, from `npx web-push generate-vapid-keys`, then redeploy. Until then, push is
   off and reminders stay in the app.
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

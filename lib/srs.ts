/**
 * Spaced repetition, SM-2 style. Cards the student finds hard come back
 * sooner; cards they know drift further apart.
 */

export type Rating = "again" | "hard" | "good" | "easy";
export const RATINGS: { value: Rating; label: string; hint: string }[] = [
  { value: "again", label: "Again", hint: "Did not remember" },
  { value: "hard", label: "Hard", hint: "Remembered with effort" },
  { value: "good", label: "Good", hint: "Remembered" },
  { value: "easy", label: "Easy", hint: "Knew it instantly" },
];

export type CardState = { intervalDays: number; ease: number; reps: number; lapses: number };

const MIN_EASE = 1.3;
const DAY = 86_400_000;

export function schedule(state: CardState, rating: Rating, now: Date = new Date()): CardState & { dueAt: Date } {
  let { intervalDays, ease, reps, lapses } = state;

  if (rating === "again") {
    return { intervalDays: 0, ease: Math.max(MIN_EASE, ease - 0.2), reps: 0, lapses: lapses + 1, dueAt: new Date(now.getTime() + 10 * 60_000) };
  }

  if (rating === "hard") {
    ease = Math.max(MIN_EASE, ease - 0.15);
    intervalDays = reps === 0 ? 1 : Math.max(1, intervalDays * 1.2);
  } else if (rating === "good") {
    intervalDays = reps === 0 ? 1 : reps === 1 ? 3 : Math.max(1, intervalDays * ease);
  } else {
    ease = ease + 0.15;
    intervalDays = reps === 0 ? 4 : Math.max(2, intervalDays * ease * 1.3);
  }

  intervalDays = Math.min(365, Math.round(intervalDays * 10) / 10);
  return { intervalDays, ease: Math.round(ease * 100) / 100, reps: reps + 1, lapses, dueAt: new Date(now.getTime() + intervalDays * DAY) };
}

export function describeInterval(days: number): string {
  if (days <= 0) return "10 min";
  if (days < 30) return `${Math.round(days)}d`;
  if (days < 365) return `${Math.round(days / 30)}mo`;
  return "1y";
}

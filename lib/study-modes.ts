/**
 * Shared logic for the flashcard study modes (Learn, Test and Match): building
 * questions from a deck's cards and checking typed answers. Runs in the
 * browser; nothing here talks to the server.
 */

export type StudyCard = { id: string; front: string; back: string };

/** Which side the student answers with. "both" mixes them question by question. */
export type AnswerWith = "back" | "front" | "both";

export function shuffle<T>(list: readonly T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
  }
  return copy;
}

/** Prompt and answer for a card, given which side the student answers with. */
export function sides(card: StudyCard, answerWith: AnswerWith, flip = Math.random() < 0.5) {
  const useFront = answerWith === "front" || (answerWith === "both" && flip);
  return useFront ? { prompt: card.back, answer: card.front, answerSide: "front" as const } : { prompt: card.front, answer: card.back, answerSide: "back" as const };
}

/* ------------------------------------------------------------------ */
/* Checking typed answers                                              */
/* ------------------------------------------------------------------ */

function normaliseAnswer(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\b(the|a|an)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function distance(a: string, b: string) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min((row[j - 1] as number) + 1, (prev[j] as number) + 1, (prev[j - 1] as number) + cost);
    }
    prev = row;
  }
  return prev[b.length] as number;
}

export type Verdict = "correct" | "typo" | "wrong";

/**
 * Grades a typed answer. Ignores case, accents, punctuation, articles and
 * anything in brackets; a small typo still counts (and is pointed out). For
 * answers with several parts separated by commas, slashes or "or", matching
 * any one part counts.
 */
export function gradeTyped(response: string, answer: string): Verdict {
  const given = normaliseAnswer(response);
  if (!given) return "wrong";
  const options = [answer, ...answer.split(/\s*(?:[,;/]|\bor\b)\s*/i)].map(normaliseAnswer).filter(Boolean);
  for (const option of options) {
    if (given === option) return "correct";
  }
  for (const option of options) {
    const allowed = option.length <= 3 ? 0 : option.length <= 8 ? 1 : Math.min(3, Math.floor(option.length * 0.12));
    if (distance(given, option) <= allowed) return "typo";
  }
  return "wrong";
}

/** Long answers are impractical to type, so Learn masters them with a second multiple-choice round instead. */
export function typeable(answer: string) {
  return answer.trim().length <= 70;
}

/* ------------------------------------------------------------------ */
/* Multiple choice                                                     */
/* ------------------------------------------------------------------ */

/** Up to `count` options: the right answer plus distinct wrong ones from other cards, shuffled. */
export function choicesFor(card: StudyCard, cards: StudyCard[], answerSide: "front" | "back", count = 4) {
  const right = card[answerSide];
  const seen = new Set([normaliseAnswer(right)]);
  const wrong: string[] = [];
  for (const other of shuffle(cards)) {
    if (other.id === card.id) continue;
    const text = other[answerSide];
    const key = normaliseAnswer(text);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    wrong.push(text);
    if (wrong.length >= count - 1) break;
  }
  return shuffle([right, ...wrong]);
}

/* ------------------------------------------------------------------ */
/* Test                                                                */
/* ------------------------------------------------------------------ */

export type TestType = "written" | "multiple_choice" | "true_false" | "matching";

export type TestQuestion =
  | { kind: "written"; id: string; cardId: string; prompt: string; answer: string }
  | { kind: "multiple_choice"; id: string; cardId: string; prompt: string; answer: string; options: string[] }
  | { kind: "true_false"; id: string; cardId: string; prompt: string; shown: string; answer: string; isTrue: boolean }
  | { kind: "matching"; id: string; items: { cardId: string; prompt: string; answer: string }[]; options: string[] };

export const TEST_TYPE_LABEL: Record<TestType, string> = {
  true_false: "True or false",
  multiple_choice: "Multiple choice",
  matching: "Matching",
  written: "Written",
};

/**
 * Builds a test like Quizlet's: the chosen number of cards, split as evenly as
 * possible across the chosen question types, each card asked once.
 */
export function buildTest(cards: StudyCard[], options: { count: number; types: TestType[]; answerWith: AnswerWith }): TestQuestion[] {
  const picked = shuffle(cards).slice(0, Math.max(1, Math.min(options.count, cards.length)));
  let types = options.types.length ? options.types : (["multiple_choice"] as TestType[]);
  /* Matching needs at least three cards and multiple choice at least two. */
  if (picked.length < 3) types = types.filter((t) => t !== "matching");
  if (cards.length < 2) types = types.filter((t) => t !== "multiple_choice" && t !== "true_false");
  if (types.length === 0) types = ["written"];

  const order: TestType[] = ["true_false", "multiple_choice", "matching", "written"];
  types = order.filter((t) => types.includes(t));
  const per = Math.floor(picked.length / types.length);
  let extra = picked.length % types.length;
  const share = new Map<TestType, number>();
  for (const type of types) {
    share.set(type, per + (extra > 0 ? 1 : 0));
    if (extra > 0) extra--;
  }
  /* A matching block needs three cards: borrow from the largest other types while they keep at least one. */
  while (share.has("matching") && (share.get("matching") as number) < 3) {
    const donor = types.filter((t) => t !== "matching" && (share.get(t) as number) > 1).sort((a, b) => (share.get(b) as number) - (share.get(a) as number))[0];
    if (!donor) break;
    share.set(donor, (share.get(donor) as number) - 1);
    share.set("matching", (share.get("matching") as number) + 1);
  }
  const questions: TestQuestion[] = [];
  let cursor = 0;

  for (const type of types) {
    const take = share.get(type) ?? 0;
    if (type === "matching" && take > 0 && take < 3) {
      /* Too few for a matching block: ask these as multiple choice instead. */
      for (const card of picked.slice(cursor, cursor + take)) {
        const s = sides(card, options.answerWith);
        questions.push({ kind: "multiple_choice", id: `mc-${card.id}`, cardId: card.id, prompt: s.prompt, answer: s.answer, options: choicesFor(card, cards, s.answerSide) });
      }
      cursor += take;
      continue;
    }
    const slice = picked.slice(cursor, cursor + take);
    cursor += take;
    if (type === "matching") {
      /* Matching blocks of up to 6, so the answer list stays readable. */
      for (let i = 0; i < slice.length; i += 6) {
        const block = slice.slice(i, i + 6);
        const items = block.map((card) => {
          const s = sides(card, options.answerWith === "both" ? "back" : options.answerWith);
          return { cardId: card.id, prompt: s.prompt, answer: s.answer };
        });
        questions.push({ kind: "matching", id: `match-${i}-${block[0]?.id}`, items, options: shuffle(items.map((x) => x.answer)) });
      }
      continue;
    }
    for (const card of slice) {
      const s = sides(card, options.answerWith);
      if (type === "written") questions.push({ kind: "written", id: `w-${card.id}`, cardId: card.id, prompt: s.prompt, answer: s.answer });
      else if (type === "multiple_choice")
        questions.push({ kind: "multiple_choice", id: `mc-${card.id}`, cardId: card.id, prompt: s.prompt, answer: s.answer, options: choicesFor(card, cards, s.answerSide) });
      else {
        const isTrue = Math.random() < 0.5 || cards.length < 2;
        const other = shuffle(cards.filter((c) => c.id !== card.id && normaliseAnswer(c[s.answerSide]) !== normaliseAnswer(s.answer)))[0];
        const shown = isTrue || !other ? s.answer : other[s.answerSide];
        questions.push({ kind: "true_false", id: `tf-${card.id}`, cardId: card.id, prompt: s.prompt, shown, answer: s.answer, isTrue: isTrue || !other });
      }
    }
  }
  return questions;
}

/** Number of points a question is worth: one per card it asks about. */
export function questionPoints(q: TestQuestion) {
  return q.kind === "matching" ? q.items.length : 1;
}

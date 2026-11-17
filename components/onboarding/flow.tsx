"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Plus } from "lucide-react";
import { completeOnboarding } from "@/lib/actions/profile";
import { INSTITUTIONS, SCHOLARSHIPS } from "@/lib/catalog";
import { GRADE_LEVELS, STRANDS, greetingName } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { fireConfetti } from "@/components/ui/confetti";
import { Input } from "@/components/ui/field";
import { StarMark } from "@/components/ui/logo";
import { MASCOT_NAME, Mascot } from "@/components/ui/mascot";

type Answers = {
  displayName: string;
  gradeLevel: (typeof GRADE_LEVELS)[number] | "";
  strand: (typeof STRANDS)[number] | "";
  targetCourse: string;
  institutions: string[];
  exams: string[];
  scholarships: string[];
  studyDays: number[];
  dailyGoalMinutes: number;
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const GOALS = [
  { minutes: 20, label: "20 minutes", note: "A light, steady habit" },
  { minutes: 45, label: "45 minutes", note: "A solid daily review" },
  { minutes: 60, label: "1 hour", note: "Focused preparation" },
  { minutes: 90, label: "1 hour 30 minutes", note: "Intensive, with breaks" },
];

function Choice({
  selected,
  onClick,
  title,
  note,
  multi,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  note?: string;
  multi?: boolean;
}) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-[border-color,background-color] duration-200",
        selected ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-line-strong",
      )}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{title}</span>
        {note ? <span className="mt-0.5 block text-xs text-muted">{note}</span> : null}
      </span>
      <span
        className={cn(
          "grid size-5 shrink-0 place-items-center border transition-colors duration-200",
          multi ? "rounded-md" : "rounded-full",
          selected ? "border-accent bg-accent text-white" : "border-line-strong",
        )}
      >
        {selected ? <Check className="size-3" strokeWidth={3} /> : null}
      </span>
    </button>
  );
}

function CustomAdd({ placeholder, onAdd }: { placeholder: string; onAdd: (value: string) => void }) {
  const [value, setValue] = React.useState("");
  const add = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setValue("");
  };
  return (
    <div className="flex gap-2">
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            add();
          }
        }}
        placeholder={placeholder}
        maxLength={120}
        aria-label={placeholder}
      />
      <Button variant="secondary" onClick={add} disabled={!value.trim()} className="h-10">
        <Plus className="size-4" />
        Add
      </Button>
    </div>
  );
}

export function OnboardingFlow({ initialName }: { initialName: string }) {
  const router = useRouter();
  const [step, setStep] = React.useState(0);
  const [direction, setDirection] = React.useState<1 | -1>(1);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();
  const [answers, setAnswers] = React.useState<Answers>({
    displayName: initialName,
    gradeLevel: "",
    strand: "",
    targetCourse: "",
    institutions: [],
    exams: [],
    scholarships: [],
    studyDays: [1, 2, 3, 4, 5],
    dailyGoalMinutes: 45,
  });
  const examsTouched = React.useRef(false);

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) => setAnswers((a) => ({ ...a, [key]: value }));
  const toggle = (key: "institutions" | "exams" | "scholarships", value: string) =>
    setAnswers((a) => ({
      ...a,
      [key]: a[key].includes(value) ? a[key].filter((v) => v !== value) : [...a[key], value],
    }));

  const institutionOptions = [
    ...INSTITUTIONS.map((i) => ({ value: i.name, note: i.exam ? `Entrance exam: ${i.exam}` : undefined })),
    ...answers.institutions.filter((n) => !INSTITUTIONS.some((i) => i.name === n)).map((value) => ({ value, note: undefined })),
  ];
  const examOptions = [
    ...INSTITUTIONS.filter((i) => i.exam).map((i) => ({ value: i.exam as string, note: i.name })),
    ...answers.exams.filter((n) => !INSTITUTIONS.some((i) => i.exam === n)).map((value) => ({ value, note: "Added by you" })),
  ];
  const scholarshipOptions = [
    ...SCHOLARSHIPS.map((s) => ({ value: s.name, note: s.organization })),
    ...answers.scholarships.filter((n) => !SCHOLARSHIPS.some((s) => s.name === n)).map((value) => ({ value, note: "Added by you" })),
  ];

  const steps: {
    key: string;
    question: string;
    help?: string;
    valid: boolean;
    optional?: boolean;
    body: React.ReactNode;
  }[] = [
    {
      key: "name",
      question: "What should we call you?",
      help: "This is how Northstar greets you. A nickname is perfect.",
      valid: answers.displayName.trim().length > 0,
      body: (
        <Input
          autoFocus
          value={answers.displayName}
          onChange={(e) => set("displayName", e.target.value)}
          maxLength={40}
          placeholder="Your name or nickname"
          aria-label="Your name or nickname"
          className="h-12 text-base"
        />
      ),
    },
    {
      key: "grade",
      question: "What grade are you in?",
      help: "We use this to pace your reminders for the application season.",
      valid: answers.gradeLevel !== "",
      body: (
        <div role="radiogroup" aria-label="Grade level" className="space-y-2">
          {GRADE_LEVELS.map((g) => (
            <Choice key={g} title={g} selected={answers.gradeLevel === g} onClick={() => set("gradeLevel", g)} />
          ))}
        </div>
      ),
    },
    {
      key: "strand",
      question: "Which strand are you taking?",
      valid: answers.strand !== "",
      body: (
        <div role="radiogroup" aria-label="Academic strand" className="grid grid-cols-2 gap-2">
          {STRANDS.map((s) => (
            <Choice key={s} title={s} selected={answers.strand === s} onClick={() => set("strand", s)} />
          ))}
        </div>
      ),
    },
    {
      key: "course",
      question: "What course are you aiming for?",
      help: "Not sure yet? Skip this. You can set it any time in Settings.",
      valid: true,
      optional: true,
      body: (
        <Input
          autoFocus
          value={answers.targetCourse}
          onChange={(e) => set("targetCourse", e.target.value)}
          maxLength={120}
          placeholder="e.g. BS Computer Science"
          aria-label="Target course"
          className="h-12 text-base"
        />
      ),
    },
    {
      key: "schools",
      question: "Which universities are you applying to?",
      help: "Pick any that you are considering. Each one gets its own tracker with a starter checklist.",
      valid: true,
      optional: true,
      body: (
        <div className="space-y-3">
          <div className="space-y-2">
            {institutionOptions.map((o) => (
              <Choice
                key={o.value}
                multi
                title={o.value}
                note={o.note}
                selected={answers.institutions.includes(o.value)}
                onClick={() => toggle("institutions", o.value)}
              />
            ))}
          </div>
          <CustomAdd
            placeholder="Add another school"
            onAdd={(v) => !answers.institutions.includes(v) && toggle("institutions", v)}
          />
        </div>
      ),
    },
    {
      key: "exams",
      question: "Which entrance exams will you take?",
      help: "We pre-selected the exams for the schools you chose. Adjust as needed.",
      valid: true,
      optional: true,
      body: (
        <div className="space-y-3">
          <div className="space-y-2">
            {examOptions.map((o) => (
              <Choice
                key={o.value}
                multi
                title={o.value}
                note={o.note}
                selected={answers.exams.includes(o.value)}
                onClick={() => {
                  examsTouched.current = true;
                  toggle("exams", o.value);
                }}
              />
            ))}
          </div>
          <CustomAdd
            placeholder="Add another exam"
            onAdd={(v) => {
              examsTouched.current = true;
              if (!answers.exams.includes(v)) toggle("exams", v);
            }}
          />
        </div>
      ),
    },
    {
      key: "scholarships",
      question: "Any scholarships you want to track?",
      help: "Northstar links each one to its official website. Dates always come from the provider, never from us.",
      valid: true,
      optional: true,
      body: (
        <div className="space-y-3">
          <div className="space-y-2">
            {scholarshipOptions.map((o) => (
              <Choice
                key={o.value}
                multi
                title={o.value}
                note={o.note}
                selected={answers.scholarships.includes(o.value)}
                onClick={() => toggle("scholarships", o.value)}
              />
            ))}
          </div>
          <CustomAdd
            placeholder="Add another scholarship"
            onAdd={(v) => !answers.scholarships.includes(v) && toggle("scholarships", v)}
          />
        </div>
      ),
    },
    {
      key: "days",
      question: "Which days do you plan to review?",
      help: "Rest days matter too. Your streak only counts the days you plan to study, plus any extra days you choose to.",
      valid: answers.studyDays.length > 0,
      body: (
        <div role="group" aria-label="Study days" className="grid grid-cols-7 gap-1.5">
          {DAYS.map((label, index) => {
            const selected = answers.studyDays.includes(index);
            return (
              <button
                key={label}
                type="button"
                role="checkbox"
                aria-checked={selected}
                aria-label={label}
                onClick={() =>
                  set("studyDays", selected ? answers.studyDays.filter((d) => d !== index) : [...answers.studyDays, index])
                }
                className={cn(
                  "h-14 rounded-xl border text-[13px] font-medium transition-colors duration-200",
                  selected ? "border-accent bg-accent text-white" : "border-line bg-surface text-muted hover:border-line-strong",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      ),
    },
    {
      key: "goal",
      question: "How long can you study on those days?",
      help: "Pick something you can keep up. Consistency beats long hours, and you can change this later.",
      valid: true,
      body: (
        <div role="radiogroup" aria-label="Daily study goal" className="space-y-2">
          {GOALS.map((g) => (
            <Choice
              key={g.minutes}
              title={g.label}
              note={g.note}
              selected={answers.dailyGoalMinutes === g.minutes}
              onClick={() => set("dailyGoalMinutes", g.minutes)}
            />
          ))}
        </div>
      ),
    },
  ];

  const current = steps[step];
  const isLast = step === steps.length - 1;

  function goTo(next: number) {
    setError(null);
    setDirection(next > step ? 1 : -1);
    /* Entering the exams step: pre-select the exams of the chosen schools unless the student already edited them. */
    if (steps[next]?.key === "exams" && !examsTouched.current) {
      const suggested = INSTITUTIONS.filter((i) => i.exam && answers.institutions.includes(i.name)).map((i) => i.exam as string);
      set("exams", suggested);
    }
    setStep(next);
  }

  function finish() {
    if (!answers.gradeLevel || !answers.strand) return;
    const payload = {
      ...answers,
      displayName: answers.displayName.trim(),
      gradeLevel: answers.gradeLevel,
      strand: answers.strand,
      targetCourse: answers.targetCourse.trim() || undefined,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
    startTransition(async () => {
      const result = await completeOnboarding(payload);
      if (!result.ok) return setError(result.error);
      fireConfetti();
      router.replace("/dashboard");
      router.refresh();
    });
  }

  function next() {
    if (!current?.valid || pending) return;
    if (isLast) finish();
    else goTo(step + 1);
  }

  if (!current) return null;
  const progress = ((step + 1) / steps.length) * 100;

  return (
    <div className="flex min-h-dvh flex-col" style={{ backgroundImage: "var(--glow)" }}>
      <header className="mx-auto flex w-full max-w-xl items-center gap-4 px-5 pt-6">
        <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-[linear-gradient(165deg,#22408a,#0a1430)] text-[#fff3d1]">
          <StarMark className="size-[18px]" />
        </span>
        <div
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-hover"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={step + 1}
          aria-label="Onboarding progress"
        >
          <div className="h-full rounded-full bg-accent transition-[width] duration-300 ease-out-soft" style={{ width: `${progress}%` }} />
        </div>
        <span className="tabular w-10 shrink-0 text-right text-xs text-muted">
          {step + 1} / {steps.length}
        </span>
      </header>

      <form
        className="mx-auto flex w-full max-w-xl flex-1 flex-col px-5"
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        <div
          key={current.key}
          className="flex-1 pb-6 pt-10 sm:pt-16"
          style={{ animation: `${direction === 1 ? "rise" : "fade-in"} 0.28s cubic-bezier(0.22,1,0.36,1) both` }}
        >
          {step === 0 ? (
            <div className="mb-5 flex items-center gap-3">
              <Mascot mood="happy" className="size-14 shrink-0" />
              <p className="rounded-2xl rounded-bl-md border border-line bg-surface px-3.5 py-2 text-[13px]">
                Hi! I&apos;m <strong>{MASCOT_NAME}</strong>. Welcome to Northstar. Let&apos;s set things up together.
              </p>
            </div>
          ) : step === 1 && answers.displayName.trim() ? (
            <div className="mb-4 flex items-center gap-2.5">
              <Mascot mood="idle" className="size-10 shrink-0" />
              <p className="text-[13px] font-medium text-accent-text">Nice to meet you, {greetingName(answers.displayName)}!</p>
            </div>
          ) : null}
          <h1 className="text-[26px] font-semibold leading-tight tracking-tight sm:text-3xl">{current.question}</h1>
          {current.help ? <p className="mt-2.5 max-w-md text-sm text-muted">{current.help}</p> : null}
          <div className="mt-7">{current.body}</div>
          {error ? (
            <p role="alert" className="mt-4 rounded-[10px] border border-red/25 bg-red-soft px-3 py-2.5 text-[13px] text-red">
              {error}
            </p>
          ) : null}
        </div>

        <div className="safe-bottom sticky bottom-0 -mx-5 flex items-center justify-between gap-3 border-t border-line bg-bg/85 px-5 py-4 backdrop-blur">
          <Button variant="ghost" onClick={() => goTo(step - 1)} disabled={step === 0 || pending} className={cn(step === 0 && "invisible")}>
            <ArrowLeft className="size-4" />
            Back
          </Button>
          <Button type="submit" variant="primary" size="lg" disabled={!current.valid} loading={pending} className="min-w-36">
            {isLast ? "Finish setup" : current.optional && isEmpty(current.key, answers) ? "Skip" : "Continue"}
            {!isLast && !pending ? <ArrowRight className="size-4" /> : null}
          </Button>
        </div>
      </form>
    </div>
  );
}

function isEmpty(key: string, a: Answers) {
  if (key === "course") return a.targetCourse.trim() === "";
  if (key === "schools") return a.institutions.length === 0;
  if (key === "exams") return a.exams.length === 0;
  if (key === "scholarships") return a.scholarships.length === 0;
  return false;
}

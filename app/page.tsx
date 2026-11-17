import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, CalendarClock, FileCheck2, GraduationCap, Newspaper, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/shell/theme";
import { buttonClass } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { getUser } from "@/lib/auth/guard";

export const dynamic = "force-dynamic";

const FEATURES = [
  {
    icon: GraduationCap,
    title: "Every application in one place",
    body: "Track universities, entrance exams and scholarships with statuses, requirements and deadlines.",
  },
  {
    icon: CalendarClock,
    title: "Deadlines you will not miss",
    body: "A calendar and reminders at 14 days, 7 days and 48 hours, so nothing sneaks up on you.",
  },
  {
    icon: FileCheck2,
    title: "Documents, organized",
    body: "Store Form 137, report cards and certificates privately and see what is still missing.",
  },
  {
    icon: BookOpen,
    title: "Review that sticks",
    body: "A focus timer, streaks that respect rest days, flashcards with spaced repetition and quizzes.",
  },
  {
    icon: Sparkles,
    title: "A study assistant",
    body: "Ask questions, turn your notes into flashcards and quizzes, and get explanations at your level.",
  },
  {
    icon: Newspaper,
    title: "Official updates, sourced",
    body: "Admissions and scholarship announcements checked daily, always linked to where they came from.",
  },
];

export default async function LandingPage() {
  const user = await getUser();
  if (user) redirect(user.onboarded ? "/dashboard" : "/onboarding");

  return (
    <div className="min-h-dvh" style={{ backgroundImage: "var(--glow)", backgroundRepeat: "no-repeat" }}>
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
        <Logo />
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <Link href="/login" className={buttonClass("ghost", "sm")}>
            Sign in
          </Link>
          <Link href="/signup" className={buttonClass("primary", "sm")}>
            Get started
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="animate-rise pb-16 pt-14 sm:pt-24">
          <p className="text-[13px] font-medium text-accent-text">For Filipino senior high school students</p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-[56px]">
            Your college journey,{" "}
            <span className="font-display font-normal italic text-accent-text">guided</span>.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-[17px]">
            Northstar keeps your applications, entrance exams, scholarships, documents and review schedule in one calm
            place, so you always know what to do next.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className={buttonClass("primary", "lg")}>
              Create your free account
            </Link>
            <Link href="/login" className={buttonClass("outline", "lg")}>
              I already have one
            </Link>
          </div>
        </section>

        <section aria-label="What Northstar does" className="grid gap-x-10 gap-y-9 border-t border-line py-14 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div key={feature.title}>
              <feature.icon className="size-5 text-accent-text" strokeWidth={1.8} aria-hidden="true" />
              <h2 className="mt-3.5 text-[15px] font-semibold tracking-tight">{feature.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{feature.body}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="mx-auto max-w-5xl px-5 py-8 text-xs text-faint sm:px-8">
        Northstar is an independent student tool. Always confirm dates and requirements with the official source.
      </footer>
    </div>
  );
}

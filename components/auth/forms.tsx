"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, MailCheck } from "lucide-react";
import { login, requestPasswordReset, resetPassword, signup } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = React.useState(false);
  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} className="pr-10" />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-faint hover:text-fg"
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-[10px] border border-red/25 bg-red-soft px-3 py-2.5 text-[13px] text-red">
      {message}
    </p>
  );
}

function Heading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-7">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await login({ email: String(form.get("email") ?? ""), password: String(form.get("password") ?? "") });
      if (!result.ok) return setError(result.error);
      router.replace(result.data.onboarded ? "/dashboard" : "/onboarding");
      router.refresh();
    });
  }

  return (
    <>
      <Heading title="Welcome back" subtitle="Sign in to pick up where you left off." />
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" required autoFocus />
        </Field>
        <Field label="Password" htmlFor="password">
          <PasswordInput id="password" name="password" autoComplete="current-password" required />
        </Field>
        <FormError message={error} />
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={pending}>
          Sign in
        </Button>
      </form>
      <div className="mt-6 flex items-center justify-between text-[13px] text-muted">
        <Link href="/forgot-password" className="hover:text-fg">
          Forgot password?
        </Link>
        <span>
          New here?{" "}
          <Link href="/signup" className="font-medium text-accent-text hover:underline">
            Create an account
          </Link>
        </span>
      </div>
    </>
  );
}

export function SignupForm() {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await signup({
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      if (!result.ok) return setError(result.error);
      router.replace("/onboarding");
      router.refresh();
    });
  }

  return (
    <>
      <Heading title="Create your Northstar" subtitle="One place for applications, deadlines and review. Free to use." />
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="What should we call you?" htmlFor="name">
          <Input id="name" name="name" autoComplete="given-name" maxLength={40} required autoFocus placeholder="Your first name or nickname" />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" required />
        </Field>
        <Field label="Password" htmlFor="password" hint="At least 10 characters.">
          <PasswordInput id="password" name="password" autoComplete="new-password" minLength={10} required />
        </Field>
        <FormError message={error} />
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={pending}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-[13px] text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent-text hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}

export function ForgotPasswordForm({ emailReady }: { emailReady: boolean }) {
  const [error, setError] = React.useState<string | null>(null);
  const [sent, setSent] = React.useState(false);
  const [pending, startTransition] = React.useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await requestPasswordReset({ email: String(form.get("email") ?? "") });
      if (!result.ok) return setError(result.error);
      setSent(true);
    });
  }

  if (sent) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-5 grid size-12 place-items-center rounded-xl bg-accent-soft text-accent-text">
          <MailCheck className="size-6" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">Check your inbox</h1>
        <p className="mt-2 text-sm text-muted">
          If an account exists for that email, a reset link is on its way. It works for one hour.
        </p>
        <Link href="/login" className="mt-6 inline-block text-[13px] font-medium text-accent-text hover:underline">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      <Heading title="Reset your password" subtitle="Enter your email and we will send you a link to choose a new one." />
      {!emailReady ? (
        <p className="mb-4 rounded-[10px] border border-amber/25 bg-amber-soft px-3 py-2.5 text-[13px] text-muted">
          Email is not set up on this Northstar yet, so reset links cannot be sent. If you are still signed in on another
          device, you can change your password in Settings.
        </p>
      ) : null}
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" required autoFocus />
        </Field>
        <FormError message={error} />
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={pending} disabled={!emailReady}>
          Send reset link
        </Button>
      </form>
      <p className="mt-6 text-center text-[13px] text-muted">
        <Link href="/login" className="hover:text-fg">
          Back to sign in
        </Link>
      </p>
    </>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      const result = await resetPassword({ token, password: String(form.get("password") ?? "") });
      if (!result.ok) return setError(result.error);
      router.replace("/dashboard");
      router.refresh();
    });
  }

  return (
    <>
      <Heading title="Choose a new password" subtitle="You will be signed in right after, and signed out everywhere else." />
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="New password" htmlFor="password" hint="At least 10 characters.">
          <PasswordInput id="password" name="password" autoComplete="new-password" minLength={10} required autoFocus />
        </Field>
        <FormError message={error} />
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={pending}>
          Save new password
        </Button>
      </form>
    </>
  );
}

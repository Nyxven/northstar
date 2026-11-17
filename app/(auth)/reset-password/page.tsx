import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (!token) {
    return (
      <div className="text-center">
        <h1 className="text-xl font-semibold tracking-tight">This link is not valid</h1>
        <p className="mt-2 text-sm text-muted">Reset links only work once and expire after an hour.</p>
        <Link href="/forgot-password" className="mt-6 inline-block text-[13px] font-medium text-accent-text hover:underline">
          Request a new link
        </Link>
      </div>
    );
  }
  return <ResetPasswordForm token={token} />;
}

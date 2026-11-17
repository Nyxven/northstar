import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forms";
import { integrations } from "@/lib/env";

export const metadata: Metadata = { title: "Reset password" };
export const dynamic = "force-dynamic";

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm emailReady={integrations().email} />;
}

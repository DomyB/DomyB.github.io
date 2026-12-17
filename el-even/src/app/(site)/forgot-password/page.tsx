import type { Metadata } from "next";
import Link from "next/link";
import { requestPasswordReset } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AuthCard } from "@/components/auth-card";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Reset your password" lead="Enter the email you booked or registered with and we will send you a link.">
      <ActionForm action={requestPasswordReset} className="grid gap-5">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" className="field" autoComplete="email" required />
        </div>
        <SubmitButton pendingLabel="Sending…" className="btn btn-primary w-full">Send the link</SubmitButton>
      </ActionForm>
      <p className="mt-6 text-sm"><Link className="link" href="/login">Back to sign in</Link></p>
    </AuthCard>
  );
}

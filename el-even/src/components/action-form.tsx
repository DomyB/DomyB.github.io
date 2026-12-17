"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { useI18n } from "@/i18n/client";
import type { FormState } from "@/lib/form";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

/** A form bound to a server action. Shows the action's error or success message
    in a live region, and clears the fields after a success when asked to. */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
  confirm,
}: {
  action: Action;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  /** Ask before submitting, for actions that are hard to undo. */
  confirm?: string;
}) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form
      ref={ref}
      action={formAction}
      className={className}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {children}
      <div aria-live="polite" role="status">
        {state?.error ? (
          <p className="mt-3 border-l-2 border-rosso bg-rosso/5 px-3 py-2 text-sm text-rosso-deep">{state.error}</p>
        ) : state?.ok ? (
          <p className="mt-3 border-l-2 border-ok bg-ok/5 px-3 py-2 text-sm text-ok">{state.ok}</p>
        ) : null}
      </div>
    </form>
  );
}

export function SubmitButton({
  children,
  className = "btn btn-primary",
  pendingLabel,
  name,
  value,
}: {
  children: React.ReactNode;
  className?: string;
  pendingLabel?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  const { t } = useI18n();
  return (
    <button type="submit" className={className} disabled={pending} name={name} value={value}>
      {pending ? (pendingLabel ?? t.form.working) : children}
    </button>
  );
}

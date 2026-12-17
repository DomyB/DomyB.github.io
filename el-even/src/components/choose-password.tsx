import { choosePassword } from "@/actions/auth";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { ActionForm, SubmitButton } from "./action-form";

/** Shown to a guest whose account was opened automatically while booking. */
export function ChoosePassword({ id = "cp" }: { id?: string }) {
  return (
    <ActionForm action={choosePassword} resetOnSuccess className="mt-4 grid gap-4">
      <p className="text-muted">You are signed in on this device. Choose a password to come back to your booking from anywhere.</p>
      <div>
        <label className="label" htmlFor={`${id}-password`}>Choose a password</label>
        <input id={`${id}-password`} name="password" type="password" className="field" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" aria-describedby={`${id}-hint`} />
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">At least {MIN_PASSWORD_LENGTH} characters.</p>
      </div>
      <div><SubmitButton className="btn btn-ink">Save password</SubmitButton></div>
    </ActionForm>
  );
}

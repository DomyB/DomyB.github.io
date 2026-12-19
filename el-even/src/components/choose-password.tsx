import { choosePassword } from "@/actions/auth";
import { fmt } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { ActionForm, SubmitButton } from "./action-form";

/** Shown to a guest whose account was opened automatically while booking. */
export async function ChoosePassword({ id = "cp" }: { id?: string }) {
  const { m } = await getI18n();
  const t = m.common.choosePassword;
  return (
    <ActionForm action={choosePassword} resetOnSuccess className="mt-4 grid gap-4">
      <p className="text-muted">{t.lead}</p>
      <div>
        <label className="label" htmlFor={`${id}-password`}>{t.label}</label>
        <input id={`${id}-password`} name="password" type="password" className="field" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" aria-describedby={`${id}-hint`} />
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">{fmt(t.hint, { min: MIN_PASSWORD_LENGTH })}</p>
      </div>
      <div><SubmitButton className="btn btn-ink">{t.save}</SubmitButton></div>
    </ActionForm>
  );
}

import { ne } from "drizzle-orm";
import { createStaff, resetStaffPassword, updateStaff } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Badge } from "@/components/badges";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { ROLE_DESCRIPTIONS, ROLE_LABELS, STAFF_ROLES } from "@/lib/permissions";

export const metadata = { title: "Team" };

export default async function TeamPage() {
  const me = await requireStaff("team");
  const team = await db.select().from(users).where(ne(users.role, "guest")).orderBy(users.name);
  const roles = STAFF_ROLES as Exclude<(typeof STAFF_ROLES)[number], "guest">[];

  return (
    <>
      <StaffTitle title="Team" lead="Each person signs in with their own account and sees only what their role needs." />
      <Panel title="Access levels" className="mb-6">
        <dl className="divide-y divide-stone">
          {roles.map((r) => (
            <div key={r} className="grid gap-1 py-2.5 sm:grid-cols-[9rem_1fr]">
              <dt className="font-semibold">{ROLE_LABELS[r]}</dt>
              <dd className="text-muted">{ROLE_DESCRIPTIONS[r]}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        {team.map((u) => (
          <Panel key={u.id}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">{u.name}{u.id === me.id ? " (you)" : ""}</h2>
              <Badge tone={u.active ? "good" : "muted"}>{u.active ? "Active" : "Deactivated"}</Badge>
            </div>
            <p className="text-muted">{u.email}</p>
            <ActionForm action={updateStaff} className="mt-4 flex flex-wrap items-end gap-3">
              <input type="hidden" name="user" value={u.id} />
              <div>
                <label className="label" htmlFor={`role-${u.id}`}>Role</label>
                <select id={`role-${u.id}`} name="role" className="field" defaultValue={u.role}>
                  {roles.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                </select>
              </div>
              <label className="flex min-h-[2.875rem] items-center gap-2"><input type="checkbox" name="active" defaultChecked={u.active} className="size-4" /> Can sign in</label>
              <SubmitButton className="btn btn-ink btn-sm">Save</SubmitButton>
            </ActionForm>
            <details className="mt-4 border-t border-stone pt-3">
              <summary className="cursor-pointer text-sm underline underline-offset-4">Set a new password</summary>
              <ActionForm action={resetStaffPassword} resetOnSuccess className="mt-3 flex flex-wrap items-end gap-3">
                <input type="hidden" name="user" value={u.id} />
                <div><label className="label" htmlFor={`pw-${u.id}`}>New password</label><input id={`pw-${u.id}`} name="password" type="password" className="field" minLength={MIN_PASSWORD_LENGTH} required autoComplete="new-password" /></div>
                <SubmitButton className="btn btn-outline btn-sm">Change</SubmitButton>
              </ActionForm>
            </details>
          </Panel>
        ))}
      </div>

      <Panel title="Add a team member" className="mt-6 max-w-2xl">
        <ActionForm action={createStaff} resetOnSuccess className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="n-name">Name</label><input id="n-name" name="name" className="field" required /></div>
            <div><label className="label" htmlFor="n-email">Email</label><input id="n-email" name="email" type="email" className="field" required autoComplete="off" /></div>
            <div>
              <label className="label" htmlFor="n-role">Role</label>
              <select id="n-role" name="role" className="field" required defaultValue="cleaner">
                {roles.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
              </select>
            </div>
            <div><label className="label" htmlFor="n-pw">First password</label><input id="n-pw" name="password" type="password" className="field" minLength={MIN_PASSWORD_LENGTH} required autoComplete="new-password" /></div>
          </div>
          <div><SubmitButton className="btn btn-primary btn-sm">Add to the team</SubmitButton></div>
        </ActionForm>
      </Panel>
    </>
  );
}

import { ne } from "drizzle-orm";
import { createStaff, resetStaffPassword, updateStaff } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Badge } from "@/components/badges";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { users } from "@/db/schema";
import { fmt } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { requireStaff } from "@/lib/auth";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { STAFF_ROLES } from "@/lib/permissions";

export async function generateMetadata() {
  const { m } = await getI18n();
  return { title: m.staff.team.metaTitle };
}

export default async function TeamPage() {
  const me = await requireStaff("team");
  const { m } = await getI18n();
  const t = m.staff.team;
  const team = await db.select().from(users).where(ne(users.role, "guest")).orderBy(users.name);
  const roles = STAFF_ROLES as Exclude<(typeof STAFF_ROLES)[number], "guest">[];

  return (
    <>
      <StaffTitle title={t.title} lead={t.lead} />
      <Panel title={t.accessLevels} className="mb-6">
        <dl className="divide-y divide-stone">
          {roles.map((r) => (
            <div key={r} className="grid gap-1 py-2.5 sm:grid-cols-[9rem_1fr]">
              <dt className="font-semibold">{m.common.roles[r]}</dt>
              <dd className="text-muted">{t.roleDescriptions[r]}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        {team.map((u) => (
          <Panel key={u.id}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">{u.id === me.id ? fmt(t.you, { name: u.name }) : u.name}</h2>
              <Badge tone={u.active ? "good" : "muted"}>{u.active ? t.active : t.deactivated}</Badge>
            </div>
            <p className="text-muted">{u.email}</p>
            <ActionForm action={updateStaff} className="mt-4 flex flex-wrap items-end gap-3">
              <input type="hidden" name="user" value={u.id} />
              <div>
                <label className="label" htmlFor={`role-${u.id}`}>{t.role}</label>
                <select id={`role-${u.id}`} name="role" className="field" defaultValue={u.role}>
                  {roles.map((r) => <option key={r} value={r}>{m.common.roles[r]}</option>)}
                </select>
              </div>
              <label className="flex min-h-[2.875rem] items-center gap-2"><input type="checkbox" name="active" defaultChecked={u.active} className="size-4" /> {t.canSignIn}</label>
              <SubmitButton className="btn btn-ink btn-sm">{t.save}</SubmitButton>
            </ActionForm>
            <details className="mt-4 border-t border-stone pt-3">
              <summary className="cursor-pointer text-sm underline underline-offset-4">{t.setPassword}</summary>
              <ActionForm action={resetStaffPassword} resetOnSuccess className="mt-3 flex flex-wrap items-end gap-3">
                <input type="hidden" name="user" value={u.id} />
                <div><label className="label" htmlFor={`pw-${u.id}`}>{t.newPassword}</label><input id={`pw-${u.id}`} name="password" type="password" className="field" minLength={MIN_PASSWORD_LENGTH} required autoComplete="new-password" /></div>
                <SubmitButton className="btn btn-outline btn-sm">{t.change}</SubmitButton>
              </ActionForm>
            </details>
          </Panel>
        ))}
      </div>

      <Panel title={t.addTitle} className="mt-6 max-w-2xl">
        <ActionForm action={createStaff} resetOnSuccess className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="n-name">{t.name}</label><input id="n-name" name="name" className="field" required /></div>
            <div><label className="label" htmlFor="n-email">{t.email}</label><input id="n-email" name="email" type="email" className="field" required autoComplete="off" /></div>
            <div>
              <label className="label" htmlFor="n-role">{t.role}</label>
              <select id="n-role" name="role" className="field" required defaultValue="cleaner">
                {roles.map((r) => <option key={r} value={r}>{m.common.roles[r]}</option>)}
              </select>
            </div>
            <div><label className="label" htmlFor="n-pw">{t.firstPassword}</label><input id="n-pw" name="password" type="password" className="field" minLength={MIN_PASSWORD_LENGTH} required autoComplete="new-password" /></div>
          </div>
          <div><SubmitButton className="btn btn-primary btn-sm">{t.add}</SubmitButton></div>
        </ActionForm>
      </Panel>
    </>
  );
}

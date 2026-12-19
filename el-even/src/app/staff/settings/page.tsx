import { saveSettingsAction } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Badge } from "@/components/badges";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { fmt } from "@/i18n/format";
import { rich } from "@/i18n/rich";
import { getI18n } from "@/i18n/server";
import { requireStaff } from "@/lib/auth";
import { appUrl, emailConfigured } from "@/lib/email";
import { getSettings, stripeConfigured } from "@/lib/settings";

export async function generateMetadata() {
  const { m } = await getI18n();
  return { title: m.staff.settings.metaTitle };
}

export default async function SettingsPage() {
  await requireStaff("settings");
  const { m } = await getI18n();
  const t = m.staff.settings;
  const s = await getSettings();
  const bank = s.payments.bankTransfer;
  return (
    <>
      <StaffTitle title={t.title} lead={t.lead} />
      <ActionForm action={saveSettingsAction} className="grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-6">
        <Panel title={t.stripeTitle}>
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone={stripeConfigured() ? "good" : "bad"}>{stripeConfigured() ? t.connected : t.notConnected}</Badge>
            <Badge tone={process.env.STRIPE_WEBHOOK_SECRET ? "good" : "bad"}>{process.env.STRIPE_WEBHOOK_SECRET ? t.webhookSet : t.webhookNotSet}</Badge>
          </div>
          <p className="mt-3 text-muted">
            {rich(fmt(t.stripeHelp, { url: `${appUrl()}/api/stripe/webhook` }), { code: (c) => <span className="break-all font-mono text-sm">{c}</span> })}
          </p>
        </Panel>

        <Panel title={t.bankTitle}>
          <label className="flex items-center gap-2"><input type="checkbox" name="bankEnabled" defaultChecked={bank.enabled} className="size-4" /> {t.bankEnabled}</label>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="s-holder">{t.accountHolder}</label><input id="s-holder" name="accountHolder" className="field" defaultValue={bank.accountHolder} maxLength={120} /></div>
            <div><label className="label" htmlFor="s-iban">{t.iban}</label><input id="s-iban" name="iban" className="field font-mono" defaultValue={bank.iban} autoComplete="off" /></div>
            <div><label className="label" htmlFor="s-bic">{t.bic}</label><input id="s-bic" name="bic" className="field font-mono" defaultValue={bank.bic} maxLength={11} autoComplete="off" /></div>
          </div>
        </Panel>

        <Panel title={t.onArrivalTitle}>
          <label className="flex items-center gap-2"><input type="checkbox" name="onArrivalEnabled" defaultChecked={s.payments.onArrival.enabled} className="size-4" /> {t.onArrivalEnabled}</label>
        </Panel>

        <Panel title={t.timesTitle}>
          <p className="mb-4 text-muted">{t.timesHelp}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="s-in">{t.checkInFrom}</label><input id="s-in" name="checkInFrom" type="time" className="field" defaultValue={s.stay.checkInFrom ?? ""} /></div>
            <div><label className="label" htmlFor="s-out">{t.checkOutBy}</label><input id="s-out" name="checkOutBy" type="time" className="field" defaultValue={s.stay.checkOutBy ?? ""} /></div>
          </div>
        </Panel>

        <Panel title={t.alertsTitle}>
          <div className="mb-3"><Badge tone={emailConfigured() ? "good" : "bad"}>{emailConfigured() ? t.emailConnected : t.emailNotConnected}</Badge></div>
          <label className="label" htmlFor="s-notify">{t.notifyEmail}</label>
          <input id="s-notify" name="notifyEmail" type="email" className="field" defaultValue={s.notifyEmail} placeholder="direzione@el-even.com" />
        </Panel>

        <div><SubmitButton>{t.save}</SubmitButton></div>
      </ActionForm>
    </>
  );
}

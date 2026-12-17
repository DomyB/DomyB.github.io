import { saveSettingsAction } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Badge } from "@/components/badges";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { requireStaff } from "@/lib/auth";
import { appUrl, emailConfigured } from "@/lib/email";
import { getSettings, stripeConfigured } from "@/lib/settings";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireStaff("settings");
  const s = await getSettings();
  const bank = s.payments.bankTransfer;
  return (
    <>
      <StaffTitle title="Settings" lead="What guests are offered when they book, and what they are told about their stay." />
      <ActionForm action={saveSettingsAction} className="grid max-w-3xl gap-6">
        <Panel title="Online payment (Stripe)">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone={stripeConfigured() ? "good" : "bad"}>{stripeConfigured() ? "Connected" : "Not connected"}</Badge>
            <Badge tone={process.env.STRIPE_WEBHOOK_SECRET ? "good" : "bad"}>{process.env.STRIPE_WEBHOOK_SECRET ? "Payment notifications set up" : "Payment notifications not set up"}</Badge>
          </div>
          <p className="mt-3 text-muted">
            Guests pay on Stripe’s secure page. Which methods appear there (cards, Apple Pay, Google Pay, PayPal, Klarna, SEPA debit and others) is switched on and off in the Stripe dashboard under Settings → Payment methods; nothing needs changing here. The keys are set where the site is hosted, and Stripe must send payment notifications to <span className="break-all font-mono text-sm">{appUrl()}/api/stripe/webhook</span>.
          </p>
        </Panel>

        <Panel title="Bank transfer">
          <label className="flex items-center gap-2"><input type="checkbox" name="bankEnabled" defaultChecked={bank.enabled} className="size-4" /> Offer bank transfer. Dates are held 72 hours; you confirm when the money arrives.</label>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="s-holder">Account holder</label><input id="s-holder" name="accountHolder" className="field" defaultValue={bank.accountHolder} maxLength={120} /></div>
            <div><label className="label" htmlFor="s-iban">IBAN</label><input id="s-iban" name="iban" className="field font-mono" defaultValue={bank.iban} autoComplete="off" /></div>
            <div><label className="label" htmlFor="s-bic">BIC / SWIFT</label><input id="s-bic" name="bic" className="field font-mono" defaultValue={bank.bic} maxLength={11} autoComplete="off" /></div>
          </div>
        </Panel>

        <Panel title="Pay at the property">
          <label className="flex items-center gap-2"><input type="checkbox" name="onArrivalEnabled" defaultChecked={s.payments.onArrival.enabled} className="size-4" /> Let guests book without paying online. Each request is held 48 hours until the team confirms it.</label>
        </Panel>

        <Panel title="Arrival and departure">
          <p className="mb-4 text-muted">Shown to guests only when set. Leave empty if the times are agreed individually.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="s-in">Check-in from</label><input id="s-in" name="checkInFrom" type="time" className="field" defaultValue={s.stay.checkInFrom ?? ""} /></div>
            <div><label className="label" htmlFor="s-out">Check-out by</label><input id="s-out" name="checkOutBy" type="time" className="field" defaultValue={s.stay.checkOutBy ?? ""} /></div>
          </div>
        </Panel>

        <Panel title="Alerts for the team">
          <div className="mb-3"><Badge tone={emailConfigured() ? "good" : "bad"}>{emailConfigured() ? "Email delivery connected" : "Email delivery not connected: messages are stored but not sent"}</Badge></div>
          <label className="label" htmlFor="s-notify">Send new bookings, requests and complaints to</label>
          <input id="s-notify" name="notifyEmail" type="email" className="field" defaultValue={s.notifyEmail} placeholder="direzione@el-even.com" />
        </Panel>

        <div><SubmitButton>Save settings</SubmitButton></div>
      </ActionForm>
    </>
  );
}

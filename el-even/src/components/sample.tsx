import { getI18n } from "@/i18n/server";

/** Marks anything that is not yet real property content. For pages rendered on the server. */
export async function PlaceholderTag({ className = "" }: { className?: string }) {
  const { m } = await getI18n();
  return (
    <span className={`inline-block border border-current px-2 py-0.5 text-[0.8125rem] ${className}`}>
      {m.common.sample.tag}
    </span>
  );
}

/** A quiet, honest line wherever sample content is on show. For pages rendered on the server. */
export async function PreviewNotice({ children }: { children: React.ReactNode }) {
  const { m } = await getI18n();
  return (
    <aside className="border-t border-stone pt-4 text-sm text-muted" role="note">
      <p>
        <strong className="font-medium text-ink">{m.common.sample.notice} </strong>
        {children}
      </p>
    </aside>
  );
}

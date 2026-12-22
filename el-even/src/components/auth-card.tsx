export function AuthCard({ title, lead, children }: { title: string; lead?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="shell py-14 sm:py-20">
      <div className="mx-auto max-w-md">
        <h1 className="display text-4xl sm:text-5xl">{title}</h1>
        {lead ? <p className="mt-3 text-muted">{lead}</p> : null}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}

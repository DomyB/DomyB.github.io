export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="shell pb-12 pt-14 sm:pb-16 sm:pt-20">
      <p className="eyebrow text-brass">{eyebrow}</p>
      <h1 className="display mt-4 max-w-4xl text-5xl sm:text-6xl lg:text-7xl">{title}</h1>
      {children ? <div className="mt-6 max-w-2xl text-lg text-muted">{children}</div> : null}
    </header>
  );
}

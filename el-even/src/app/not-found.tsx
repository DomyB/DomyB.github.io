import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell flex flex-1 flex-col items-start justify-center py-24">
      <p className="eyebrow text-brass">Page not found</p>
      <h1 className="display mt-4 text-5xl sm:text-7xl">This door doesn’t open.</h1>
      <p className="mt-4 text-lg text-muted">The page may have moved, or the address may be mistyped.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">Back to the start</Link>
        <Link href="/apartments" className="btn btn-outline">The apartments</Link>
      </div>
    </main>
  );
}

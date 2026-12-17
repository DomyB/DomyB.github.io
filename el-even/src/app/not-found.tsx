import Link from "next/link";
import { getI18n } from "@/i18n/server";

export default async function NotFound() {
  const { m } = await getI18n();
  const t = m.legal.notFound;
  return (
    <main className="shell flex flex-1 flex-col items-start justify-center py-24">
      <p className="eyebrow text-brass">{t.eyebrow}</p>
      <h1 className="display mt-4 text-5xl sm:text-7xl">{t.title}</h1>
      <p className="mt-4 text-lg text-muted">{t.body}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">{t.home}</Link>
        <Link href="/rooms" className="btn btn-outline">{t.rooms}</Link>
      </div>
    </main>
  );
}

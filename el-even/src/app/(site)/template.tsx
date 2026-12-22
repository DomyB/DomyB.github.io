/** Remounted on every navigation, so each page arrives with a soft fade. */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}

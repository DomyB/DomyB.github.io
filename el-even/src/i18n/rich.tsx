import { Fragment, type ReactNode } from "react";

/** Renders a translated sentence that contains marked-up spans, so translators keep
    control of word order: rich("Set rates in <a>Rooms & rates</a>.", { a: (c) => <Link href="…">{c}</Link> }).
    Tags are not nested. A tag with no renderer is shown as plain text. */
export function rich(template: string, tags: Record<string, (chunk: string) => ReactNode>): ReactNode {
  const out: ReactNode[] = [];
  const pattern = /<(\w+)>([\s\S]*?)<\/\1>/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(template))) {
    if (match.index > last) out.push(template.slice(last, match.index));
    const render = tags[match[1]];
    out.push(<Fragment key={match.index}>{render ? render(match[2]) : match[2]}</Fragment>);
    last = match.index + match[0].length;
  }
  if (last < template.length) out.push(template.slice(last));
  return out;
}

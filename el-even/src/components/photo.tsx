import Image from "next/image";
import type { UnitImage } from "@/content/units";

/** A unit photograph, cropped around its subject. */
export function Photo({
  image,
  sizes,
  preload = false,
  className = "",
}: {
  image: UnitImage;
  sizes: string;
  preload?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      preload={preload}
      unoptimized={image.src.endsWith(".svg")}
      className={className}
      style={image.focus ? { objectPosition: image.focus } : undefined}
    />
  );
}

/** Marks anything that is not yet real property content. */
export function PlaceholderTag({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-block border border-current px-2 py-0.5 text-[0.625rem] font-semibold uppercase tracking-[0.2em] ${className}`}>
      Sample
    </span>
  );
}

/** A quiet, honest line wherever sample content is on show. */
export function PreviewNotice({ children }: { children: React.ReactNode }) {
  return (
    <aside className="flex gap-3 border-l border-brass pl-4 text-sm text-muted" role="note">
      <p>
        <strong className="font-semibold text-ink">Sample content. </strong>
        {children}
      </p>
    </aside>
  );
}

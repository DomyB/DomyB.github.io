import Image from "next/image";
import type { UnitImage } from "@/content/units";

/** A unit photograph. Placeholder frames are vector files and are served as they are. */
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
    />
  );
}

/** Marks anything that is not yet real property content. */
export function PlaceholderTag({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-block bg-ink px-2 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-white ${className}`}>
      Development placeholder
    </span>
  );
}

export function PreviewNotice({ children }: { children: React.ReactNode }) {
  return (
    <aside className="border-l-2 border-warn bg-warn/5 px-4 py-3 text-sm text-ink" role="note">
      <strong className="font-semibold">Preview build. </strong>
      {children}
    </aside>
  );
}

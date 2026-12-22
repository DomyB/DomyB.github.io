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

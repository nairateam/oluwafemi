import Image from "next/image";
import Link from "next/link";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import type { Media } from "@/payload-types";

export const cn = (...classes: (string | false | null | undefined)[]) => twMerge(classes.filter(Boolean).join(" "));

/* ---------- Icons (Lucide paths, ISC licence) ---------- */
const ICONS = {
  "arrow-up-right": "M7 7h10v10M7 17 17 7",
  "arrow-right": "M5 12h14m-7-7 7 7-7 7",
  "arrow-left": "m12 19-7-7 7-7m7 7H5",
  "arrow-down": "M12 5v14m7-7-7 7-7-7",
  check: "M20 6 9 17l-5-5",
  menu: "M4 6h16M4 12h16M4 18h16",
  x: "M18 6 6 18M6 6l12 12",
  play: "M6 3v18l15-9z",
  search: "m21 21-4.3-4.3M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z",
  building: "M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18zM6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2m12-13h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4m-4 4h4m-4 4h4m-4 4h4",
  copy: "M8 8h12v12H8zM4 16V4h12",
  download: "M12 15V3m-5 7 5 5 5-5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
  sparkles: "M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z",
  message: "M7.9 20A9 9 0 1 0 4 16.1L2 22z",
  receipt: "M4 2v20l3-2 3 2 3-2 3 2 3-2 1 .7V2l-3 2-3-2-3 2-3-2-3 2zm4 6h8m-8 4h8m-8 4h5",
  package: "m7.5 4.3 9 5.2M21 8 12 3 3 8v8l9 5 9-5zM3.3 7 12 12l8.7-5M12 22V12",
  shield: "M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z",
  zap: "M4 14 14 3l-2 8h8L10 21l2-7z",
  smartphone: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm5 16h.01",
  globe: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20",
  lock: "M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z",
  heart: "M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z",
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("shrink-0", className)}>
      <path d={ICONS[name]} />
    </svg>
  );
}

/* ---------- Type ---------- */
export function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("mono text-muted", className)}>{children}</p>;
}

/** The cut-through wordmark. Size it with a text-* class. */
export function Cut({ text, className }: { text: string; className?: string }) {
  return (
    <span className={cn("cut", className)} aria-label={text} role="img">
      <span className="cut__top" aria-hidden="true">
        {text}
      </span>
      <span className="cut__bottom" aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

/* ---------- Media ---------- */
type ImgProps = {
  media: Media | null | undefined;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fit?: "cover" | "contain";
  /** object-position; defaults to the focal point. Pass null to leave it to a class. */
  position?: string | null;
  style?: CSSProperties;
};

/** Local uploads come from /api/media; make Payload's absolute URLs relative so next/image treats them as local. Cloudinary URLs pass through. */
const localSrc = (url: string) => {
  const at = url.indexOf("/api/media/");
  return /^https?:/.test(url) && at > 0 ? url.slice(at) : url;
};

/** An uploaded image filling its (positioned) parent, honouring the focal point. */
export function Img({ media, className, sizes = "100vw", priority, fit = "cover", position, style }: ImgProps) {
  if (!media?.url) return null;
  const objectPosition = position === null ? undefined : (position ?? `${media.focalX ?? 50}% ${media.focalY ?? 50}%`);
  return (
    <Image
      src={localSrc(media.url)}
      alt={media.alt ?? ""}
      fill
      sizes={sizes}
      priority={priority}
      // next/image can't rasterise SVGs; serve them as they are.
      unoptimized={media.mimeType === "image/svg+xml"}
      className={cn(fit === "cover" ? "object-cover" : "object-contain", className)}
      style={{ objectPosition, ...style }}
    />
  );
}

/* ---------- Buttons ---------- */
type ButtonProps = { href: string; children: ReactNode; variant?: "ink" | "lime" | "outline" | "outline-light"; icon?: IconName; className?: string; external?: boolean };

export function Button({ href, children, variant = "ink", icon, className, external }: ButtonProps) {
  const styles = {
    ink: "bg-ink text-white hover:bg-black",
    lime: "bg-lime text-ink hover:brightness-95",
    outline: "border-[1.5px] border-ink text-ink hover:bg-ink hover:text-white",
    "outline-light": "border-[1.5px] border-white/40 text-white hover:border-white",
  }[variant];
  const props: Partial<ComponentProps<"a">> = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <Link href={href} {...props} data-magnetic className={cn("inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-bold transition", styles, className)}>
      {children}
      {icon ? <Icon name={icon} size={17} className={variant === "ink" ? "text-lime" : undefined} /> : null}
    </Link>
  );
}

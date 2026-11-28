import type { CSSProperties } from "react";
import type { Media } from "@/payload-types";
import { Icon, Img, cn } from "./ui";

/*
 * Device frames for screenshots. Both scale with their width, so the same frame works
 * on a small card and a full-width panel. A screenshot taller than its screen (a
 * full-page capture) scrolls through the page while the device is hovered.
 */

const ratioOf = (media: Media | null | undefined) => (media?.width && media?.height ? media.height / media.width : 0);

function Screen({ media, ratio, sizes, priority }: { media: Media | null | undefined; ratio: number; sizes: string; priority?: boolean }) {
  const length = ratioOf(media) / ratio;
  if (length < 1.15) return <Img media={media} sizes={sizes} priority={priority} position="50% 0%" />;
  // Longer pages take longer, so the scroll reads at roughly the same speed.
  const duration = Math.min(16, Math.max(3, length * 1.7));
  return (
    <Img
      media={media}
      sizes={sizes}
      priority={priority}
      position={null}
      className="object-top transition-[object-position] duration-[1.4s] ease-in-out group-hover/device:object-bottom group-hover/device:duration-(--scroll) motion-reduce:transition-none"
      style={{ "--scroll": `${duration}s` } as CSSProperties}
    />
  );
}

/** An iPhone-style frame: titanium rim, side buttons, Dynamic Island and a glass glare. */
export function Phone({ media, className, sizes = "320px", priority }: { media: Media | null | undefined; className?: string; sizes?: string; priority?: boolean }) {
  return (
    <div className={cn("group/device relative shrink-0", className)}>
      <span aria-hidden="true" className="phone-button top-[17%] left-[-1.1%] h-[3.4%]" />
      <span aria-hidden="true" className="phone-button top-[23.5%] left-[-1.1%] h-[6.4%]" />
      <span aria-hidden="true" className="phone-button top-[31.5%] left-[-1.1%] h-[6.4%]" />
      <span aria-hidden="true" className="phone-button top-[25%] right-[-1.1%] h-[10%]" />
      <div className="phone-rim relative rounded-[16%/7.4%] p-[1.4%]">
        <div className="relative rounded-[15%/6.9%] bg-[#050506] p-[3.2%]">
          <div className="relative aspect-[390/844] overflow-hidden rounded-[11.6%/5.4%] bg-[#000]">
            <Screen media={media} ratio={844 / 390} sizes={sizes} priority={priority} />
            <span aria-hidden="true" className="absolute top-[1.7%] left-1/2 z-10 h-[3.5%] w-[30%] -translate-x-1/2 rounded-full bg-[#000]" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(118deg,rgba(255,255,255,0.18)_0%,rgba(255,255,255,0.05)_22%,transparent_38%)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

const domainOf = (url?: string | null) => url?.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "") ?? "";

/** A desktop browser window with the site's address in the toolbar. */
export function Browser({
  media,
  url,
  className,
  ratio = 10 / 16,
  sizes = "(min-width: 1024px) 60vw, 100vw",
  priority,
}: {
  media: Media | null | undefined;
  url?: string | null;
  className?: string;
  /** Height of the page area as a share of its width. */
  ratio?: number;
  sizes?: string;
  priority?: boolean;
}) {
  const domain = domainOf(url);
  return (
    <div className={cn("@container", className)}>
      <div className="group/device overflow-hidden rounded-[1.3cqw] bg-[#F7F6F2] shadow-device ring-1 ring-[rgba(0,0,0,0.1)]">
        <div className="relative flex h-[4.6cqw] items-center gap-[0.75cqw] border-b border-[rgba(0,0,0,0.06)] bg-[#EDECE7] px-[1.7cqw]">
          <span className="size-[1.1cqw] rounded-full bg-[#FF5F57]" />
          <span className="size-[1.1cqw] rounded-full bg-[#FEBC2E]" />
          <span className="size-[1.1cqw] rounded-full bg-[#28C840]" />
          {domain ? (
            <span className="absolute top-1/2 left-1/2 flex h-[2.8cqw] w-[38%] -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-[0.6cqw] rounded-[0.8cqw] bg-white/85 text-[clamp(7px,1.35cqw,14px)] font-medium text-[#5C5B57]">
              <Icon name="lock" className="size-[1.2cqw]" />
              {domain}
            </span>
          ) : null}
        </div>
        <div className="relative bg-white" style={{ aspectRatio: 1 / ratio }}>
          <Screen media={media} ratio={ratio} sizes={sizes} priority={priority} />
        </div>
      </div>
    </div>
  );
}

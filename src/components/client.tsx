"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn, Icon } from "./ui";

/**
 * Adds .is-in to [data-reveal] elements once they reach the viewport. A scroll check backs up
 * the IntersectionObserver, so fast scrolling (or a jump to an anchor) never leaves a section hidden.
 */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    const pending = () => Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)"));
    const show = (el: Element) => el.classList.add("is-in");
    const sweep = () => pending().forEach((el) => el.getBoundingClientRect().top < window.innerHeight * 0.95 && show(el));
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && (show(e.target), observer?.unobserve(e.target))), { rootMargin: "0px 0px -5% 0px" })
      : null;
    pending().forEach((el) => (observer ? observer.observe(el) : show(el)));
    let frame = 0;
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(sweep); };
    sweep();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { observer?.disconnect(); window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, [pathname]);
  return null;
}

/** Live local time in the site owner's timezone. */
export function LocalTime({ timezone }: { timezone: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => {
      try {
        setNow(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: timezone, timeZoneName: "short" }).format(new Date()));
      } catch {
        setNow(null);
      }
    };
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [timezone]);
  return <span suppressHydrationWarning>{now ?? "—"}</span>;
}

type NavItem = { href: string; label: string };

/** Header links with the current page marked, plus the mobile menu. */
export function NavLinks({ items, tone }: { items: NavItem[]; tone: "light" | "dark" }) {
  const pathname = usePathname();
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const base = tone === "dark" ? "text-white/70 hover:text-white" : "text-ink-2 hover:text-ink";
  const active = tone === "dark" ? "text-white" : "text-ink";

  return (
    <>
      <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            className={cn("text-[15px] font-medium underline-offset-[6px] transition", isActive(item.href) ? cn(active, "font-bold underline decoration-2") : base)}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <button
        type="button"
        onClick={() => setOpenOn(open ? null : pathname)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className={cn("grid size-10 place-items-center rounded-full border lg:hidden", tone === "dark" ? "border-white/20 text-white" : "border-line text-ink")}
      >
        <Icon name={open ? "x" : "menu"} />
      </button>
      {open ? (
        <div id="mobile-menu" className="fixed inset-x-0 top-[76px] bottom-0 z-40 flex flex-col gap-2 bg-paper px-5 py-6 lg:hidden">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="border-b border-line py-4 text-3xl font-bold tracking-tight text-ink">
              {item.label}
            </Link>
          ))}
        </div>
      ) : null}
    </>
  );
}

/** Work page filters, done on the client so the page itself stays cached. */
export function WorkFilter({ filters }: { filters: { value: string; label: string; count: number }[] }) {
  const [active, setActive] = useState("all");
  return (
    <>
      <div role="toolbar" aria-label="Filter projects" className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={active === f.value}
            onClick={() => setActive(f.value)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition",
              active === f.value ? "border-ink bg-ink text-white" : "border-line text-ink hover:border-ink",
            )}
          >
            {f.label}
            <span className={cn("mono text-[11px]", active === f.value ? "text-lime" : "text-muted")}>{f.count}</span>
          </button>
        ))}
      </div>
      <style>{active === "all" ? "" : `[data-cats]:not([data-cats~="${active}"]){display:none}`}</style>
    </>
  );
}

/** Copies text to the clipboard with brief feedback. */
export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          /* clipboard blocked */
        }
      }}
      className={className}
    >
      <Icon name={copied ? "check" : "copy"} size={15} />
      {copied ? "Copied" : "Copy address"}
    </button>
  );
}

const noop = () => () => {};

/**
 * Pointer touches for the whole site, wired once by event delegation (styles in globals.css):
 *   [data-stage]          sets --tx/--ty (-1 to 1) so its [data-depth] layers drift and tilt
 *   [data-magnetic]       pulls the element a little toward the pointer
 *   [data-glow]           a soft light follows the pointer
 *   [data-cursor="Label"] a label bubble follows the pointer
 * Pointer effects only run with a mouse or trackpad, and nothing moves with reduced motion.
 */
export function Interactions() {
  const bubble = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState({ text: "", on: false });

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stage: HTMLElement | null = null;
    let magnet: HTMLElement | null = null;
    let label: string | null = null;
    let x = 0;
    let y = 0;
    let bx = 0;
    let by = 0;
    let frame = 0;
    let follow = 0;
    const clear = (el: HTMLElement | null, ...props: string[]) => props.forEach((p) => el?.style.removeProperty(p));
    const ratio = (v: number, start: number, size: number) => (((v - start) / size) * 2 - 1).toFixed(3);

    // The bubble eases after the pointer, and stops once it has caught up.
    const chase = () => {
      bx += (x - bx) * 0.22;
      by += (y - by) * 0.22;
      if (bubble.current) bubble.current.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
      follow = Math.abs(x - bx) + Math.abs(y - by) > 0.5 ? requestAnimationFrame(chase) : 0;
    };

    const update = (target: Element | null) => {
      frame = 0;
      const nextStage = target?.closest<HTMLElement>("[data-stage]") ?? null;
      if (nextStage !== stage) clear(stage, "--tx", "--ty");
      stage = nextStage;
      if (stage) {
        const r = stage.getBoundingClientRect();
        stage.style.setProperty("--tx", ratio(x, r.left, r.width));
        stage.style.setProperty("--ty", ratio(y, r.top, r.height));
      }
      const nextMagnet = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
      if (nextMagnet !== magnet) clear(magnet, "--mx", "--my");
      magnet = nextMagnet;
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        magnet.style.setProperty("--mx", `${((x - r.left - r.width / 2) * 0.2).toFixed(1)}px`);
        magnet.style.setProperty("--my", `${((y - r.top - r.height / 2) * 0.3).toFixed(1)}px`);
      }
      const glow = target?.closest<HTMLElement>("[data-glow]");
      if (glow) {
        const r = glow.getBoundingClientRect();
        glow.style.setProperty("--gx", `${x - r.left}px`);
        glow.style.setProperty("--gy", `${y - r.top}px`);
      }
      const next = target?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? null;
      if (next !== label) {
        label = next;
        setCursor((c) => (next ? { text: next, on: true } : { ...c, on: false }));
      }
    };

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      // While hidden, the bubble waits under the pointer so it appears in place.
      if (!label) {
        bx = x;
        by = y;
      }
      const target = e.target instanceof Element ? e.target : null;
      if (!frame) frame = requestAnimationFrame(() => update(target));
      if (!follow) follow = requestAnimationFrame(chase);
    };
    const onLeave = () => update(null);
    // A click on a labelled card navigates away; don't leave its label behind.
    const onClick = () => {
      label = null;
      setCursor((c) => ({ ...c, on: false }));
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("click", onClick);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("click", onClick);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(follow);
    };
  }, []);

  return (
    <div ref={bubble} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-[90]">
      <span className={cn("cursor-bubble", cursor.on && "is-on")}>{cursor.text}</span>
    </div>
  );
}

/**
 * A stat that counts up from zero when it scrolls into view, e.g. “70” or “14”. Numbers that
 * are already on screen, or that need no counting (“0%”), simply show their value.
 */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const match = /^(\D*)(\d+(?:\.\d+)?)(.*)$/.exec(value);
    const el = ref.current;
    if (!el || !match || Number(match[2]) === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [, before, number, after] = match;
    const decimals = number.split(".")[1]?.length ?? 0;
    let frame = 0;
    let first = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const wasFirst = first;
        first = false;
        // Start from zero only if it began off screen, so nothing visibly resets.
        if (!entry.isIntersecting) {
          if (wasFirst) setShown(`${before}0${after}`);
          return;
        }
        observer.disconnect();
        if (wasFirst) return;
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / 1300);
          setShown(before + (Number(number) * (1 - Math.pow(1 - t, 4))).toFixed(decimals) + after);
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}

/** A play button over a poster that opens the film in a player. */
export function FilmButton({ src, title, className }: { src: string; title: string; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <button
        type="button"
        data-cursor="Play film"
        aria-label={`Play film: ${title}`}
        onClick={() => {
          dialog.current?.showModal();
          void video.current?.play().catch(() => undefined);
        }}
        className={cn("group/play absolute inset-0 grid place-items-center", className)}
      >
        <span className="grid size-[60px] place-items-center rounded-full bg-[#F5F3EE]/90 text-[#13201F] shadow-[0_10px_30px_rgba(0,0,0,0.35)] transition duration-300 group-hover/play:scale-110">
          <Icon name="play" size={22} className="translate-x-px fill-current" />
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        onClose={() => video.current?.pause()}
        onClick={(e) => e.target === dialog.current && close()}
        className="m-auto w-[min(1100px,92vw)] overflow-visible bg-transparent p-0 backdrop:bg-[rgb(0_0_0/0.82)] backdrop:backdrop-blur-sm"
      >
        <button type="button" onClick={close} className="absolute -top-12 right-0 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20">
          Close <Icon name="x" size={16} />
        </button>
        <video ref={video} src={src} controls playsInline preload="none" className="aspect-video w-full rounded-2xl bg-black" />
      </dialog>
    </>
  );
}

/** The current year (client-side, so cached pages never go stale on 1 January). */
export function Year() {
  const year = useSyncExternalStore(noop, () => new Date().getFullYear(), () => null);
  return <span>{year ?? ""}</span>;
}

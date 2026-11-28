import Link from "next/link";
import type { Setting } from "@/payload-types";
import { LocalTime, NavLinks, Year } from "./client";
import { Button, Cut, Icon, Mono, cn } from "./ui";

const NAV = [
  { href: "/work", label: "Work" },
  { href: "/work/maris", label: "Maris" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Site header. `tone="dark"` sits on the home hero; inner pages use the light bar. */
export function SiteHeader({ settings, tone = "light" }: { settings: Setting; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <header className={cn("relative z-50", dark ? "bg-night text-white" : "border-b border-line bg-paper text-ink")}>
      <div className="wrap flex h-[76px] items-center justify-between gap-6 lg:h-[97px]">
        <Link href="/" aria-label={`${settings.name}, home`} className="text-[19px] lg:text-[22px]">
          <Cut text={`${settings.name.split(" ")[0]}. ${settings.name.split(" ").slice(-1)[0]?.[0] ?? ""}`} />
        </Link>
        <NavLinks items={NAV} tone={tone} />
        <div className="hidden items-center gap-3.5 lg:flex">
          {settings.available ? (
            <span className={cn("inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-semibold", dark ? "border-white/20" : "border-line")}>
              <span className="size-2 rounded-full bg-live" />
              {settings.availabilityText}
            </span>
          ) : null}
          <Button href="/contact" variant={dark ? "lime" : "ink"} icon="arrow-up-right" className="px-5 py-3 text-sm">
            Get in touch
          </Button>
        </div>
      </div>
    </header>
  );
}

/** The dark contact footer with the giant signature. */
export function SiteFooter({ settings }: { settings: Setting }) {
  const signature = `${settings.name.split(" ")[0]}. ${settings.name.split(" ").slice(-1)[0]?.[0] ?? ""}`;
  return (
    <footer className="overflow-hidden bg-night text-white">
      <div className="wrap flex flex-col gap-10 pt-24 pb-16 lg:pt-32">
        <Mono className="text-lime">Contact</Mono>
        <h2 className="max-w-[16ch] text-[44px] leading-[1.02] font-bold tracking-[-0.045em] lg:text-[92px]">
          {settings.footerLead}{" "}
          <span className="font-serif font-normal tracking-normal text-lime italic">{settings.footerAccent}</span>
        </h2>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2.5">
            <Mono className="text-white/40">Email</Mono>
            <a href={`mailto:${settings.email}`} className="text-2xl font-semibold tracking-tight underline underline-offset-8 hover:text-lime lg:text-[44px]">
              {settings.email}
            </a>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href="/contact" variant="lime" icon="arrow-up-right">
              Start a project
            </Button>
            {settings.resumeUrl ? (
              <Button href={settings.resumeUrl} variant="outline-light" external>
                Résumé <Icon name="download" size={17} />
              </Button>
            ) : null}
          </div>
        </div>
      </div>
      <div className="wrap flex flex-col gap-4 border-t border-white/10 py-7 lg:flex-row lg:items-center lg:justify-between">
        <ul className="flex flex-wrap gap-x-7 gap-y-2">
          {(settings.socials ?? []).map((s) => (
            <li key={s.id ?? s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-[15px] text-white/80 hover:text-lime">
                {s.label} ↗
              </a>
            </li>
          ))}
        </ul>
        <Mono className="text-white/40">
          {settings.location} · <LocalTime timezone={settings.timezone || "Africa/Lagos"} />
        </Mono>
      </div>
      <div aria-hidden="true" className="select-none overflow-hidden px-3 text-[17.2vw] leading-none text-[#1e2422] lg:px-6">
        <Cut text={signature} className="-mb-[0.35em]" />
      </div>
      <div className="wrap flex justify-between py-6">
        <Mono className="text-white/35">© <Year /> {settings.name}</Mono>
        <Mono className="hidden text-white/35 sm:block">Designed and built by me</Mono>
      </div>
    </footer>
  );
}

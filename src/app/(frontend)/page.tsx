import Link from "next/link";
import type { CSSProperties } from "react";
import { CountUp, FilmButton } from "@/components/client";
import { Phone } from "@/components/devices";
import GlowCursor from "@/components/react-bits/GlowCursor";
import { ProjectVisual, projectHref } from "@/components/project-card";
import { SiteHeader } from "@/components/site";
import { Button, Cut, Icon, Img, Mono } from "@/components/ui";
import { credit, getHome, getSettings, media, projects } from "@/lib/cms";
import type { Media, Project } from "@/payload-types";

export default async function HomePage() {
  const [home, settings] = await Promise.all([getHome(), getSettings()]);
  const featured = projects(home.featured);
  const more = projects(home.more);
  const signature = `${settings.name.split(" ")[0]}. ${settings.name.split(" ").slice(-1)[0]?.[0] ?? ""}`;

  return (
    <>
      {/* ---------- Hero ---------- */}
      {/* A trail of lime light follows the pointer across the hero (React Bits GlowCursor). */}
      <GlowCursor color="#CDF24B" intensity={1.1} trailWidth={3} linger={1.3} glow={1.1} quality="medium" theme="dark" className="bg-night text-white">
        <SiteHeader settings={settings} tone="dark" />
        <main id="main" className="wrap flex flex-col gap-10 pt-14 pb-12 lg:pt-[72px] lg:pb-14">
          <Mono className="text-lime">{home.eyebrow}</Mono>
          <h1 className="max-w-[1180px] text-[38px] leading-[1.04] font-semibold tracking-[-0.045em] lg:text-[76px] lg:leading-[1.02]">{home.statement}</h1>
          {home.proof?.length ? (
            <ul className="grid border-t border-white/10 pt-7 md:grid-cols-3">
              {home.proof.map((p, i) => {
                const inner = (
                  <>
                    <Mono className="text-[11px] text-white/40">{p.label}</Mono>
                    <span className="inline-flex items-center gap-2 text-[22px] font-bold tracking-tight">
                      {p.title}
                      {p.href ? <Icon name="arrow-up-right" className="text-lime" /> : null}
                    </span>
                    {p.text ? <span className="text-[15px] leading-relaxed text-white/60">{p.text}</span> : null}
                  </>
                );
                return (
                  <li key={p.id} className={`flex flex-col gap-2.5 py-4 md:py-0 md:pr-8 ${i ? "border-white/10 max-md:border-t md:border-l md:pl-8" : ""}`}>
                    {p.href ? (
                      <Link href={p.href} className="flex flex-col gap-2.5 hover:opacity-90">
                        {inner}
                      </Link>
                    ) : (
                      inner
                    )}
                  </li>
                );
              })}
            </ul>
          ) : null}
        </main>
        <div aria-hidden="true" className="-mb-[0.3em] select-none px-3 text-[17.2vw] leading-none text-[#1e2422] lg:px-6">
          <Cut text={signature} />
        </div>
      </GlowCursor>

      {/* ---------- Selected work ---------- */}
      <section id="work" className="wrap flex flex-col gap-6 pt-24 pb-10 lg:flex-row lg:items-end lg:justify-between lg:pt-24">
        <div className="flex flex-col gap-3.5">
          <Mono className="text-ink-2">Selected work</Mono>
          <h2 className="text-[34px] font-bold tracking-[-0.045em] lg:text-[56px]">{home.workTitle}</h2>
        </div>
        {home.workIntro ? <p className="max-w-[400px] text-[17px] leading-relaxed text-muted">{home.workIntro}</p> : null}
      </section>

      {featured[0] ? <FeaturePanel project={featured[0]} /> : null}
      {featured[1] ? <FeatureSplit project={featured[1]} /> : null}
      {featured[2] ? <FeatureWide project={featured[2]} /> : null}

      {/* ---------- Also shipped ---------- */}
      {more.length ? (
        <section className="wrap flex flex-col gap-7 py-24 lg:py-32">
          <div className="flex items-end justify-between">
            <div className="flex flex-col gap-3">
              <Mono className="text-ink-2">More work</Mono>
              <h2 className="text-[30px] font-bold tracking-[-0.04em] lg:text-[44px]">{home.moreTitle}</h2>
            </div>
            <Link href="/work" className="mono hidden text-ink-2 underline-offset-4 hover:underline md:block">
              All work →
            </Link>
          </div>
          <ul className="border-t-[1.5px] border-ink">
            {more.map((p, i) => (
              <li key={p.id} data-reveal>
                <Link href={projectHref(p)} className="group grid grid-cols-[40px_1fr_auto] items-center gap-4 border-b border-line py-6 lg:grid-cols-[48px_260px_1fr_auto_auto] lg:gap-8">
                  <span className="mono text-muted">{String(featured.length + i + 1).padStart(2, "0")}</span>
                  <span className="text-[22px] font-bold tracking-[-0.03em] lg:text-[30px]">{p.title}</span>
                  <span className="hidden text-[16px] text-ink-2 lg:block">{p.summary}</span>
                  <span className="mono hidden text-[11px] text-muted lg:block">{credit(p)}</span>
                  <span className="grid size-11 place-items-center rounded-full border-[1.5px] border-line transition group-hover:border-ink group-hover:bg-ink group-hover:text-lime">
                    <Icon name="arrow-up-right" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* ---------- Principles ---------- */}
      {home.principles?.length ? (
        <section className="bg-night py-24 text-white lg:py-32">
          <div className="wrap flex flex-col gap-14">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex flex-col gap-3">
                <Mono className="text-lime">How I work</Mono>
                <h2 className="text-[32px] font-bold tracking-[-0.045em] lg:text-[56px]">{home.principlesTitle}</h2>
              </div>
              {home.principlesIntro ? <p className="max-w-[380px] text-[17px] leading-relaxed text-white/50">{home.principlesIntro}</p> : null}
            </div>
            <ol className="grid border-t border-white/10 md:grid-cols-2">
              {home.principles.map((p, i) => (
                <li key={p.id} data-reveal className={`flex gap-7 border-b border-white/10 py-10 md:px-10 ${i % 2 ? "md:border-l" : "md:pl-0"}`}>
                  <span className="font-serif text-[44px] leading-none text-lime italic">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex flex-col gap-3">
                    <span className="text-[24px] leading-[1.15] font-bold tracking-[-0.03em]">{p.title}</span>
                    {p.text ? <span className="text-[16px] leading-relaxed text-white/60">{p.text}</span> : null}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* ---------- About teaser ---------- */}
      {home.aboutLead ? (
        <section className="wrap grid gap-10 py-24 lg:grid-cols-[1fr_1fr] lg:gap-20 lg:py-32">
          <div className="flex flex-col gap-6">
            <Mono className="text-ink-2">About</Mono>
            <p className="font-serif text-[32px] leading-[1.1] lg:text-[44px]">{home.aboutLead}</p>
          </div>
          <div className="flex flex-col justify-end gap-7">
            {home.aboutText ? <p className="text-[17px] leading-relaxed text-ink-2">{home.aboutText}</p> : null}
            <div className="flex flex-wrap gap-3">
              <Button href="/about" icon="arrow-right">
                More about me
              </Button>
              <Button href="/contact" variant="outline">
                Get in touch
              </Button>
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

const asMedia = (list?: (number | Media)[] | null) => (list ?? []).map(media).filter((m): m is Media => Boolean(m));
const depth = (d: number, r = 0) => ({ "--d": d, "--r": r }) as CSSProperties;

/** A chapter's “key: value” lines, shown as a small code listing. */
function CodeLines({ text, accent, soft }: { text: string; accent: string; soft: string }) {
  const rows = text
    .split("\n")
    .map((line) => line.split(/:\s*/))
    .filter(([key]) => key?.trim());
  return (
    <ul className="flex h-full flex-col gap-2 px-4 pt-[18px] font-mono">
      {rows.map(([key, ...value], i) => (
        <li key={i} className="flex items-center gap-2.5">
          <span className="w-11 shrink-0 rounded-md py-[3px] text-center text-[10px] tracking-[0.05em]" style={{ background: `${accent}55`, color: soft }}>
            {key.trim()}
          </span>
          <span className="truncate text-[11px] text-[#F5F3EE]/80">
            {value.join(": ")}
            {i === rows.length - 1 ? <span className="ml-1 animate-pulse" style={{ color: soft }}>▍</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Featured #1: a full branded panel with facts, the product, chapters and stats. */
function FeaturePanel({ project: p }: { project: Project }) {
  const bg = p.themeBackground || "#13201F";
  const fg = p.themeText || "#F5F3EE";
  const accent = p.themeAccent || "#147D78";
  // A light tint of the accent for small type on the dark panel.
  const soft = `color-mix(in oklab, ${accent} 42%, white)`;
  const cover = media(p.cover);
  const screens = asMedia(p.screens);
  const logo = media(p.logo);
  const backdrop = media(p.mockup?.backdrop);
  const badge = p.heroEyebrow?.replace(/^case study \d+\s*·\s*/i, "") || credit(p);
  const href = projectHref(p);
  return (
    <section className="px-3 lg:px-6" data-reveal>
      <div data-glow className="flex flex-col gap-9 overflow-hidden rounded-panel px-6 py-9 lg:p-14" style={{ background: bg, color: fg, "--glow": `${accent}30` } as CSSProperties}>
        <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
          <div className="flex flex-col gap-[22px]">
            <span className="flex flex-wrap items-center gap-4">
              <span className="font-mono text-[12px] tracking-[0.1em]" style={{ color: soft }}>
                01
              </span>
              {logo ? (
                <span className="relative h-[30px] w-[130px] lg:h-[35px] lg:w-[150px]">
                  <Img media={logo} fit="contain" position="0% 50%" sizes="150px" />
                  <span className="sr-only">{p.title}</span>
                </span>
              ) : (
                <span className="text-[26px] font-bold tracking-tight">{p.title}</span>
              )}
              <span className="mono rounded-xl border px-2.5 py-[5px] text-[10px]" style={{ borderColor: accent, background: `${accent}40`, color: soft }}>
                {badge}
              </span>
            </span>
            <h3 className="text-[32px] leading-[1.05] font-bold tracking-[-0.042em] lg:text-[52px]">{p.summary}</h3>
            {p.pullQuote ? <p className="max-w-[844px] text-[17px] leading-[1.6] opacity-70">{p.pullQuote}</p> : null}
          </div>
          {p.facts?.length ? (
            <dl className="border-t border-current/15">
              {p.facts.map((f) => (
                <div key={f.id} className="flex flex-col gap-1.5 border-b border-current/15 py-4">
                  <dt className="mono text-[10px] opacity-50">{f.label}</dt>
                  <dd className="text-[15px] font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        {/* The product: the dashboard, the phone app and the brand's tide behind them. Clipped top and bottom only. */}
        <Link href={href} data-stage data-cursor="View case" aria-label={`${p.title} case study`} className="relative block h-[300px] [clip-path:inset(0_-100vw)] sm:h-[460px] lg:h-[640px]">
          {backdrop ? (
            <div aria-hidden="true" data-depth style={depth(-8)} className="absolute -inset-x-6 top-[47%] h-[62.5%] opacity-35 lg:-inset-x-14">
              <Img media={backdrop} sizes="100vw" />
            </div>
          ) : null}
          {cover ? (
            <div data-depth style={depth(10, 1.5)} className="absolute top-0 left-0 w-[86%] md:w-[78%]">
              <div className="relative aspect-[1000/824] overflow-hidden rounded-[12px] shadow-device ring-1 ring-white/15 lg:rounded-[20px]">
                <Img media={cover} sizes="(min-width: 1024px) 66vw, 86vw" position="50% 0%" />
              </div>
            </div>
          ) : null}
          {screens[0] ? (
            <div data-depth style={depth(26, 3)} className="absolute top-[14%] right-0 w-[30%] md:top-[6%] md:right-auto md:left-[77%] md:w-[21%]">
              <Phone media={screens[0]} sizes="(min-width: 1024px) 280px, 30vw" />
            </div>
          ) : null}
        </Link>

        {p.highlights?.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {p.highlights.map((h, i) => {
              const image = media(h.image);
              const film = media(h.video);
              return (
                <article key={h.id} className="group/chapter flex flex-col gap-3.5 rounded-[24px] bg-white/[0.04] p-3.5 transition duration-500 hover:-translate-y-1 hover:bg-white/[0.07]">
                  <div className="relative h-[190px] overflow-hidden rounded-[14px] bg-[#0E1A19]">
                    {h.lines ? (
                      <CodeLines text={h.lines} accent={accent} soft={soft} />
                    ) : (
                      <Img media={image} sizes="(min-width: 1024px) 25vw, 50vw" className="transition duration-700 group-hover/chapter:scale-[1.05]" />
                    )}
                    {film?.url ? <FilmButton src={film.url} title={`${p.title}: ${h.title}`} /> : null}
                  </div>
                  <div className="flex flex-col gap-1.5 px-1.5 pb-1.5">
                    <span className="flex items-center gap-2.5">
                      <span className="mono text-[11px]" style={{ color: soft }}>
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="text-[20px] font-bold">{h.title}</span>
                    </span>
                    {h.text ? <span className="text-[14px] leading-relaxed opacity-60">{h.text}</span> : null}
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}

        <div className="flex flex-col gap-6 border-t border-current/15 pt-7 lg:flex-row lg:items-center lg:justify-between">
          <dl className="flex flex-wrap gap-x-14 gap-y-5">
            {(p.stats ?? []).map((s) => (
              <div key={s.id} className="flex flex-col gap-1">
                <dd className="text-[36px] font-bold tracking-[-0.04em] tabular-nums">
                  <CountUp value={s.value} />
                </dd>
                <dt className="order-2 text-[13px] opacity-50">{s.label}</dt>
              </div>
            ))}
          </dl>
          <Link href={href} data-magnetic className="inline-flex w-fit items-center gap-2 rounded-full px-6 py-4 text-[15px] font-bold transition hover:brightness-110" style={{ background: accent, color: fg }}>
            Read the {p.title} story <Icon name="arrow-right" size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Featured #2: copy and decisions on the left, the mockup on the right. */
function FeatureSplit({ project: p }: { project: Project }) {
  return (
    <section data-reveal className="wrap grid items-center gap-12 pt-24 lg:grid-cols-[500px_1fr] lg:gap-16 lg:pt-32">
      <div className="flex flex-col gap-6">
        <Mono>
          <span className="text-ink">02</span> · {credit(p)} · {p.sector} · {p.year}
        </Mono>
        <h3 className="text-[40px] font-bold tracking-[-0.045em] lg:text-[48px]">{p.title}</h3>
        {p.pullQuote ? <p className="font-serif text-[30px] leading-[1.12] lg:text-[38px]">{p.pullQuote}</p> : null}
        <p className="text-[16px] leading-relaxed text-ink-2">{p.summary}</p>
        {p.highlights?.length ? (
          <ul className="border-t border-line">
            {p.highlights.map((f) => (
              <li key={f.id} className="group/item flex gap-3.5 border-b border-line py-3.5 transition-colors hover:bg-white/60">
                <Icon name="check" size={17} className="mt-0.5 text-live transition duration-300 group-hover/item:scale-125" />
                <span className="flex flex-col gap-0.5">
                  <span className="text-[15px] font-bold">{f.title}</span>
                  <span className="text-[14px] text-muted">{f.text}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="flex flex-wrap items-center gap-6">
          <Button href={projectHref(p)} icon="arrow-right">
            Read the case study
          </Button>
          {p.liveUrl ? (
            <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[15px] font-semibold underline underline-offset-4">
              {p.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")} <Icon name="arrow-up-right" size={16} />
            </a>
          ) : null}
        </div>
      </div>
      <Link href={projectHref(p)} data-cursor="View case" aria-label={`${p.title} case study`} className="block">
        <ProjectVisual project={p} scene="feature" className="aspect-[780/700] rounded-[28px] lg:rounded-[40px]" sizes="(min-width: 1024px) 45vw, 90vw" />
      </Link>
    </section>
  );
}

/** Featured #3: the site in a browser, its phone view alongside, the project credited underneath. */
function FeatureWide({ project: p }: { project: Project }) {
  const cover = media(p.cover);
  const screens = asMedia(p.screens);
  const href = projectHref(p);
  const external = !p.hasCaseStudy;
  const linkProps = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <section data-reveal className="wrap flex flex-col gap-7 pt-24 lg:pt-32">
      <div className="grid gap-5 lg:h-[560px] lg:grid-cols-[1fr_380px]">
        <a href={href} {...linkProps} data-cursor={external ? "Visit site" : "View case"} aria-label={p.title} className="block">
          <ProjectVisual project={p} scene="wide" phone={false} className="aspect-[16/11] rounded-panel lg:aspect-auto lg:h-full" sizes="(min-width: 1024px) 60vw, 90vw" />
        </a>
        {screens[0] ? (
          <div data-stage className="relative hidden overflow-hidden rounded-panel lg:block" style={{ background: p.cardColor || "#0B3B28" }}>
            <div aria-hidden="true" className="absolute inset-0 scale-125 opacity-45 blur-2xl">
              <Img media={cover} sizes="380px" />
            </div>
            <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_45%,rgba(255,255,255,0.14),transparent_70%)]" />
            <div data-depth style={depth(22, 5)} className="absolute top-[9%] left-1/2 w-[52%] -translate-x-1/2">
              <Phone media={screens[0]} sizes="200px" />
            </div>
          </div>
        ) : null}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_560px] lg:gap-16">
        <div className="flex flex-col gap-3">
          <Mono>
            <span className="text-ink">03</span> · {credit(p)} · {p.sector} · {p.year}
          </Mono>
          <a href={href} {...linkProps} className="group/title inline-flex items-center gap-4 text-[40px] font-bold tracking-[-0.045em] lg:text-[48px]">
            {p.title}
            <Icon name="arrow-up-right" size={30} className="transition duration-300 group-hover/title:translate-x-1 group-hover/title:-translate-y-1" />
          </a>
          {p.stack ? (
            <ul className="flex flex-wrap gap-2 pt-2">
              {p.stack.split(",").map((s) => (
                <li key={s} className="rounded-full border border-line px-3 py-1.5 text-[13px] font-semibold transition hover:border-ink hover:bg-ink hover:text-white">
                  {s.trim()}
                </li>
              ))}
            </ul>
          ) : null}
          {p.kind === "agency" ? (
            <p className="inline-flex items-center gap-2 pt-1 text-[13px] font-semibold text-muted">
              <Icon name="building" size={15} /> Agency project · {p.agency}
            </p>
          ) : null}
        </div>
        <p className="text-[17px] leading-relaxed text-ink-2">{p.summary}</p>
      </div>
    </section>
  );
}

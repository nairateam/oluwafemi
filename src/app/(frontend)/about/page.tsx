import type { Metadata } from "next";
import { Fragment } from "react";
import { projectHref } from "@/components/project-card";
import { SiteHeader } from "@/components/site";
import { MaterialSymbol } from "@/components/symbols";
import { Button, Img, Mono, cn } from "@/components/ui";
import { getAbout, getExperience, getSettings, lines, media, paragraphs, projects } from "@/lib/cms";
import { share } from "@/lib/share";

export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getSettings();
  return { title: "About", description: "Who I am, where I’ve worked and the tools I reach for.", ...share("/about", name) };
}

export default async function AboutPage() {
  const [about, experience, settings] = await Promise.all([getAbout(), getExperience(), getSettings()]);
  const tilts = ["-rotate-[1.5deg]", "rotate-1", "-rotate-1", "rotate-[1.5deg]"];

  return (
    <>
      <SiteHeader settings={settings} />
      <main id="main">
        <section className="wrap grid gap-12 pt-14 pb-20 lg:grid-cols-[1fr_440px] lg:items-end lg:gap-16 lg:pt-[88px] lg:pb-24">
          <div className="flex flex-col gap-8">
            <Mono className="text-ink-2">About</Mono>
            <h1 className="text-[40px] leading-[1.02] font-bold tracking-[-0.045em] lg:text-[76px]">{about.title}</h1>
            {paragraphs(about.intro).map((p, i) => (
              <p key={i} className="max-w-[780px] text-[17px] leading-[1.6] text-ink-2 lg:text-[19px]">
                {p}
              </p>
            ))}
            <div className="flex flex-wrap gap-3">
              {settings.resumeUrl ? (
                <Button href={settings.resumeUrl} icon="arrow-up-right" external>
                  View résumé
                </Button>
              ) : null}
              <Button href="/contact" variant="outline">
                Get in touch
              </Button>
            </div>
          </div>
          <div className="relative aspect-[44/58] overflow-hidden rounded-[32px] bg-[#D9D3C5]">
            <Img media={media(about.portrait)} priority sizes="(min-width: 1024px) 440px, 100vw" />
          </div>
        </section>

        {about.photos?.length ? (
          <section className="wrap flex flex-col gap-7 pb-24 lg:pb-32">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex flex-col gap-2.5">
                <Mono className="text-ink-2">Off the clock</Mono>
                <h2 className="text-[30px] font-bold tracking-[-0.04em] lg:text-[44px]">{about.offTitle}</h2>
              </div>
              {about.offText ? <p className="max-w-[380px] text-[17px] leading-relaxed text-muted">{about.offText}</p> : null}
            </div>
            <div className="grid grid-cols-2 items-end gap-4 lg:grid-cols-4">
              {about.photos.map((photo, i) => (
                <figure key={photo.id} data-reveal className="flex flex-col gap-3">
                  <div className={cn("relative overflow-hidden rounded-[22px]", tilts[i % 4], i % 2 ? "aspect-[3/4]" : "aspect-[3/4.4]")}>
                    <Img media={media(photo.image)} sizes="(min-width: 1024px) 25vw, 50vw" />
                  </div>
                  {photo.caption ? <figcaption className="mono text-[11px] text-ink-2">{photo.caption}</figcaption> : null}
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        {about.services?.length ? (
          <section className="bg-night py-24 text-white lg:py-32">
            <div className="wrap flex flex-col gap-12">
              <div className="flex flex-col gap-3">
                <Mono className="text-lime">What I do</Mono>
                <h2 className="text-[32px] font-bold tracking-[-0.045em] lg:text-[56px]">{about.servicesTitle}</h2>
              </div>
              <ol className="grid border-t border-white/10 md:grid-cols-2 lg:grid-cols-4">
                {about.services.map((s, i) => (
                  <li key={s.id} data-reveal className={cn("flex flex-col gap-4 py-8 lg:px-7", i > 0 && "lg:border-l lg:border-white/10", i === 0 && "lg:pl-0")}>
                    <span className="font-serif text-[40px] leading-none text-lime italic">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-[22px] font-bold tracking-tight">{s.title}</span>
                    {s.text ? <span className="text-[15px] leading-relaxed text-white/60">{s.text}</span> : null}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        ) : null}

        {experience.length ? (
          <section className="wrap grid gap-10 py-24 lg:grid-cols-[360px_1fr] lg:gap-20 lg:py-32">
            <div className="flex flex-col gap-3">
              <Mono className="text-ink-2">Experience</Mono>
              <h2 className="text-[32px] font-bold tracking-[-0.04em] lg:text-[44px]">Where I’ve worked.</h2>
            </div>
            <ol className="border-t-[1.5px] border-ink">
              {experience.map((job) => (
                <li key={job.id} data-reveal className="flex flex-col gap-2 border-b border-line py-6 md:flex-row md:justify-between md:gap-8">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[22px] font-bold tracking-tight">{job.company}</span>
                    <span className="text-[15px] text-ink-2">{job.role}</span>
                    {job.description ? <span className="text-[14px] text-muted">{job.description}</span> : null}
                  </div>
                  <Mono className="shrink-0 text-ink-2">
                    {job.start} – {job.end || "Now"}
                  </Mono>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {about.toolkit?.length ? (
          <section className="wrap flex flex-col gap-10 pb-24 lg:pb-32">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
              <div className="flex flex-col gap-3">
                <Mono className="text-ink-2">Toolkit</Mono>
                <h2 className="text-[32px] font-bold tracking-[-0.04em] lg:text-[44px]">{about.toolkitTitle || "What I reach for."}</h2>
              </div>
              {about.toolkitIntro ? <p className="max-w-[440px] text-[17px] leading-[1.55] text-muted">{about.toolkitIntro}</p> : null}
            </div>
            <ul className="border-t-[1.5px] border-ink">
              {about.toolkit.map((layer) => {
                const used = projects(layer.usedOn);
                return (
                  <li key={layer.id} data-reveal className="group/layer grid gap-5 border-b border-line py-7 lg:grid-cols-[330px_1fr_290px] lg:items-center lg:gap-8">
                    <div className="flex items-center gap-4">
                      <span className="grid size-[52px] shrink-0 place-items-center rounded-[15px] bg-ink text-lime transition duration-300 group-hover/layer:-rotate-6 group-hover/layer:scale-105">
                        <MaterialSymbol name={layer.icon} className="size-[26px]" />
                      </span>
                      <div className="flex flex-col gap-[7px]">
                        <h3 className="text-[22px] leading-tight font-bold tracking-[-0.03em]">{layer.group}</h3>
                        {layer.caption ? <p className="mono text-[10.5px] text-muted">{layer.caption}</p> : null}
                      </div>
                    </div>
                    <ul className="flex flex-wrap gap-2">
                      {lines(layer.core).map((tool) => (
                        <li key={tool} className="rounded-full border-[1.5px] border-ink bg-ink px-4 py-[8.5px] text-[15px] font-semibold text-paper">
                          {tool}
                        </li>
                      ))}
                      {lines(layer.items).map((tool) => (
                        <li key={tool} className="rounded-full border-[1.5px] border-ink px-4 py-[8.5px] text-[15px] font-semibold transition-colors hover:bg-ink hover:text-paper">
                          {tool}
                        </li>
                      ))}
                    </ul>
                    {used.length ? (
                      <div className="flex flex-col gap-1.5">
                        <p className="mono text-[10.5px] text-muted">Used on</p>
                        <p className="text-[14px] leading-[1.45] text-ink-2">
                          {used.map((p, i) => (
                            <Fragment key={p.id}>
                              {i ? ", " : ""}
                              <a
                                href={projectHref(p)}
                                {...(p.hasCaseStudy ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                                className="underline-offset-[3px] transition-colors hover:text-ink hover:underline"
                              >
                                {p.title}
                              </a>
                            </Fragment>
                          ))}
                        </p>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] text-muted">
              <span className="inline-flex items-center gap-2.5">
                <span className="h-3 w-[22px] rounded-full bg-ink" /> Core stack, in most of what I ship
              </span>
              <span className="inline-flex items-center gap-2.5">
                <span className="h-3 w-[22px] rounded-full border-[1.5px] border-ink" /> When the job calls for it
              </span>
            </div>
          </section>
        ) : null}
      </main>
    </>
  );
}

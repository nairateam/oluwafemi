import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Phone } from "@/components/devices";
import { WorkFilter } from "@/components/client";
import { ProjectCard, projectHref } from "@/components/project-card";
import { SiteHeader } from "@/components/site";
import { Button, Icon, Img, Mono } from "@/components/ui";
import { credit, getProjects, getSettings, media } from "@/lib/cms";
import { share } from "@/lib/share";

export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getSettings();
  return { title: "Work", description: "Products I’ve designed, built and shipped — my startup, independent builds and agency work.", ...share("/work", name) };
}

const FILTERS = [
  { value: "product", label: "Product" },
  { value: "commerce", label: "Commerce" },
  { value: "platforms", label: "Platforms" },
  { value: "marketing", label: "Marketing sites" },
];

const depth = (d: number, r = 0) => ({ "--d": d, "--r": r }) as CSSProperties;

export default async function WorkPage() {
  const [all, settings] = await Promise.all([getProjects(), getSettings()]);
  const lead = all.find((p) => p.kind === "startup" && p.featured) ?? null;
  const rest = all.filter((p) => p !== lead);
  const filters = [{ value: "all", label: "All", count: all.length }, ...FILTERS.map((f) => ({ ...f, count: all.filter((p) => p.categories?.includes(f.value as never)).length }))].filter(
    (f) => f.count > 0,
  );

  return (
    <>
      <SiteHeader settings={settings} />
      <main id="main" className="flex flex-col pb-24 lg:pb-32">
        <header className="wrap flex flex-col gap-9 pt-16 pb-12 lg:pt-[88px]">
            <Mono className="text-ink-2">Work — {String(all.length).padStart(2, "0")} projects</Mono>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <h1 className="max-w-[880px] text-[44px] leading-none font-bold tracking-[-0.047em] lg:text-[80px]">Products I’ve designed, built and shipped.</h1>
              <p className="max-w-[380px] text-[17px] leading-relaxed text-muted">
                One startup, one store I shipped on my own, and the platforms and sites I’ve engineered at agencies. Each card says what I actually did on it.
              </p>
            </div>
            <WorkFilter filters={filters} />
          </header>

        {lead ? (
          <Link
            href={projectHref(lead)}
            data-cats={(lead.categories ?? []).join(" ")}
            data-cursor="View case"
            className="group wrap block"
          >
            <div className="relative grid overflow-hidden rounded-[32px] lg:h-[520px] lg:grid-cols-[600px_1fr]" style={{ background: lead.themeBackground || "#13201F", color: lead.themeText || "#F5F3EE" }}>
              <div className="relative z-10 flex flex-col justify-center gap-5 p-8 lg:p-14">
                <Mono className="opacity-70">01 · {credit(lead)}</Mono>
                <h2 className="text-[34px] leading-[1.05] font-bold tracking-[-0.04em] lg:text-[44px]">
                  {lead.title}: {lead.summary}
                </h2>
                <p className="text-[16px] leading-relaxed opacity-70">{lead.role}</p>
                <span className="inline-flex w-fit items-center gap-2 rounded-full px-5 py-3.5 text-[15px] font-bold" style={{ background: lead.themeAccent || "#147D78" }}>
                  Read the case study <Icon name="arrow-right" size={16} />
                </span>
              </div>
              <div data-stage className="relative h-[300px] lg:h-auto">
                {media(lead.mockup?.backdrop) ? (
                  <div aria-hidden="true" data-depth style={depth(-8)} className="absolute inset-x-0 bottom-0 h-[55%] opacity-30">
                    <Img media={media(lead.mockup?.backdrop)} sizes="50vw" />
                  </div>
                ) : null}
                <div data-depth style={depth(12, 1.5)} className="absolute top-10 left-6 w-[760px] lg:top-[70px] lg:left-0">
                  <div className="relative aspect-[1000/824] overflow-hidden rounded-2xl shadow-device ring-1 ring-white/15">
                    <Img media={media(lead.cover)} sizes="760px" position="50% 0%" />
                  </div>
                </div>
                {media(lead.screens?.[0]) ? (
                  <div data-depth style={depth(28, 3)} className="absolute top-6 right-[5%] w-[130px] lg:top-10 lg:w-[190px]">
                    <Phone media={media(lead.screens?.[0])} sizes="190px" />
                  </div>
                ) : null}
              </div>
            </div>
          </Link>
        ) : null}

        <div className="wrap grid gap-x-8 gap-y-14 pt-14 md:grid-cols-2">
          {rest.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i + (lead ? 1 : 0)} />
          ))}
          <div data-cats="product commerce platforms marketing" className="flex min-h-[420px] flex-col justify-end gap-5 rounded-card border-[1.5px] border-ink p-10">
            <Mono className="text-ink-2">Your project</Mono>
            <p className="text-[32px] leading-[1.08] font-bold tracking-[-0.04em] lg:text-[36px]">Have something that needs designing and building?</p>
            <Button href="/contact" variant="lime" icon="arrow-up-right" className="w-fit">
              Start a project
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}

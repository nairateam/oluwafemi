import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CaseSections } from "@/components/case-sections";
import { projectHref } from "@/components/project-card";
import { SiteHeader } from "@/components/site";
import { Icon, Img, Mono } from "@/components/ui";
import { credit, getProject, getProjects, getSettings, media } from "@/lib/cms";
import { share } from "@/lib/share";
import type { Project } from "@/payload-types";

export async function generateStaticParams() {
  const all = await getProjects();
  const slugs = all.filter((p) => p.hasCaseStudy).map((p) => ({ slug: p.slug }));
  // Cache Components needs at least one param to prerender.
  return slugs.length ? slugs : [{ slug: "maris" }];
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [project, settings] = await Promise.all([getProject(slug), getSettings()]);
  if (!project) return {};
  return {
    title: project.metaTitle || project.title,
    description: project.metaDescription || project.summary,
    ...share(`/work/${slug}`, settings.name),
  };
}

/*
 * The header is the same on every case study, so it sits in the shared shell that links
 * prefetch. The project itself depends on the URL and streams in behind the placeholder
 * (instantly for published case studies, which are all prerendered).
 */
export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const settings = await getSettings();
  return (
    <>
      <SiteHeader settings={settings} />
      <Suspense fallback={<main id="main" aria-busy="true" className="min-h-[80vh] bg-ink" />}>
        <CaseStudy params={params} />
      </Suspense>
    </>
  );
}

async function CaseStudy({ params }: Pick<PageProps<"/work/[slug]">, "params">) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project || !project.hasCaseStudy) notFound();

  const bg = project.themeBackground || "#121212";
  const fg = project.themeText || "#F5F3EE";
  const accent = project.themeAccent || "#CDF24B";
  const hero = media(project.heroImage);
  const next = project.nextProject && typeof project.nextProject === "object" ? (project.nextProject as Project) : null;

  return (
    <main id="main">
      <section style={{ background: bg, color: fg }} className="overflow-hidden">
        <div className="wrap flex flex-col gap-10 pt-10 pb-12 lg:gap-12 lg:pt-14 lg:pb-16">
          <Link href="/work" className="inline-flex w-fit items-center gap-2 text-[14px] font-semibold" style={{ color: accent }}>
            <Icon name="arrow-left" size={16} /> All work
          </Link>
          <div className="grid gap-10 lg:grid-cols-[1fr_360px] lg:items-end lg:gap-16">
            <div className="flex flex-col gap-6">
              <Mono className="opacity-70" >{project.heroEyebrow || credit(project)}</Mono>
              <h1 className="text-[40px] leading-none font-bold tracking-[-0.045em] lg:text-[80px]">{project.heroTitle || project.title}</h1>
              {project.heroIntro ? <p className="max-w-[780px] text-[17px] leading-relaxed opacity-70 lg:text-[19px]">{project.heroIntro}</p> : null}
            </div>
            {project.facts?.length ? (
              <dl className="border-t border-current/15">
                {project.facts.map((f) => (
                  <div key={f.id} className="flex flex-col gap-1.5 border-b border-current/15 py-3.5">
                    <dt className="mono text-[10px] opacity-50">{f.label}</dt>
                    <dd className="text-[14px] leading-snug font-semibold">{f.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
          {hero ? (
            <div className="relative aspect-[16/9] overflow-hidden rounded-[28px]">
              <Img media={hero} priority sizes="100vw" />
            </div>
          ) : null}
          {project.liveUrl ? (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-2 text-[15px] font-semibold underline underline-offset-4">
              Visit {project.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")} <Icon name="arrow-up-right" size={16} />
            </a>
          ) : null}
        </div>
      </section>

      <CaseSections sections={project.sections ?? []} accent={accent} />

      {next ? (
        <div className="wrap py-24 lg:py-32">
          <Link
            href={projectHref(next)}
            className="group relative flex min-h-[300px] items-end justify-between gap-6 overflow-hidden rounded-[32px] p-8 lg:p-12"
            style={{ background: next.themeBackground || next.cardColor || "#121212", color: next.themeText || "#fff" }}
          >
            <div className="absolute inset-0 opacity-35 transition duration-700 group-hover:opacity-50">
              <Img media={media(next.cover)} sizes="100vw" />
            </div>
            <div className="relative flex flex-col gap-3">
              <Mono className="opacity-80">Next project</Mono>
              <span className="text-[40px] font-bold tracking-[-0.045em] lg:text-[64px]">{next.title}</span>
              <span className="text-[17px] opacity-80">{next.summary}</span>
            </div>
            <span className="relative grid size-16 shrink-0 place-items-center rounded-full lg:size-[72px]" style={{ background: next.themeAccent || "#CDF24B", color: "#121212" }}>
              <Icon name="arrow-right" size={26} />
            </span>
          </Link>
        </div>
      ) : (
        <div className="pb-24" />
      )}
    </main>
  );
}

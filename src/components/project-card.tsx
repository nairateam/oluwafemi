import Link from "next/link";
import type { CSSProperties } from "react";
import { credit, media } from "@/lib/cms";
import type { Media, Project } from "@/payload-types";
import { Browser, Phone } from "./devices";
import { Icon, type IconName, Img, Mono, cn } from "./ui";

export const projectHref = (p: Project) => (p.hasCaseStudy ? `/work/${p.slug}` : p.liveUrl || `/work/${p.slug}`);

type Scene = "card" | "feature" | "wide";

// Where each layer sits in a scene, as a share of the scene's size.
const SCENES: Record<Scene, { browser: string; ratio?: number; phone: string; callout: string; shape: string }> = {
  card: { browser: "left-[7%] top-[15%] w-[69%]", phone: "right-[6%] top-[25%] w-[23%]", callout: "left-[7%] top-[4.5%]", shape: "-top-[38%] -right-[16%] w-[64%]" },
  feature: { browser: "left-[6%] top-[14%] w-[77%]", ratio: 490 / 600, phone: "-right-[1%] top-[19%] w-[28%]", callout: "left-[6%] top-[5%]", shape: "-top-[23%] -right-[20.5%] w-[67%]" },
  wide: { browser: "left-[8%] top-[14%] w-[84%]", phone: "hidden", callout: "left-[8%] top-[4.5%]", shape: "-top-[45%] -right-[10%] w-[55%]" },
};

const depth = (d: number, r = 0) => ({ "--d": d, "--r": r }) as CSSProperties;

/** A floating label with a live dot, e.g. “New order · via Google search”. */
function Callout({ text, icon }: { text: string; icon: IconName }) {
  return (
    <span className="animate-float inline-flex items-center gap-[0.65em] rounded-full bg-white py-[0.7em] pr-[1.1em] pl-[0.9em] text-[clamp(10px,1.9cqw,17px)] font-semibold whitespace-nowrap text-ink shadow-[0_14px_34px_-12px_rgba(0,0,0,0.5)]">
      <Icon name={icon} className="size-[1.15em]" />
      {text}
      <span className="relative flex size-[0.55em]">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-live opacity-70 motion-reduce:animate-none" />
        <span className="relative inline-flex size-full rounded-full bg-live" />
      </span>
    </span>
  );
}

/**
 * The visual for a project, as set under Card → Mockup: the cover as it is, phones over the
 * card colour, or a browser + phone scene. The scene layers drift with the pointer.
 */
export function ProjectVisual({ project, className, sizes, scene = "card", phone = true }: { project: Project; className?: string; sizes?: string; scene?: Scene; phone?: boolean }) {
  const screens = (project.screens ?? []).map(media).filter((m): m is Media => Boolean(m));
  const cover = media(project.cover);
  const mockup = project.mockup;
  const layout = mockup?.layout ?? "image";
  const background = project.cardColor ? { background: project.cardColor } : undefined;

  if (layout === "devices" && cover) {
    const at = SCENES[scene];
    const backdrop = media(mockup?.backdrop);
    return (
      <div data-stage className={cn("@container relative isolate overflow-hidden rounded-card bg-ink", className)} style={background}>
        {mockup?.shape ? <span aria-hidden="true" data-depth style={{ ...depth(-10), background: mockup.shape }} className={cn("absolute aspect-square rounded-full", at.shape)} /> : null}
        {backdrop ? (
          <div aria-hidden="true" data-depth style={depth(-6)} className="absolute inset-x-0 bottom-0 h-[58%] opacity-35">
            <Img media={backdrop} sizes="50vw" />
          </div>
        ) : null}
        <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(90%_70%_at_15%_0%,rgba(255,255,255,0.12),transparent_60%)]" />
        <div data-depth style={depth(12, 2.5)} className={cn("absolute", at.browser)}>
          <Browser media={cover} url={project.liveUrl} ratio={at.ratio} sizes={sizes ?? "(min-width: 1024px) 40vw, 90vw"} />
        </div>
        {phone && screens[0] ? (
          <div data-depth style={depth(28, 4)} className={cn("absolute", at.phone)}>
            <Phone media={screens[0]} sizes="(min-width: 1024px) 15vw, 30vw" />
          </div>
        ) : null}
        {mockup?.callout ? (
          <div data-depth style={depth(36)} className={cn("absolute z-10", at.callout)}>
            <Callout text={mockup.callout} icon={(mockup.calloutIcon ?? "search") as IconName} />
          </div>
        ) : null}
      </div>
    );
  }

  if (layout === "phones" && screens.length) {
    return (
      <div data-stage className={cn("relative overflow-hidden rounded-card bg-line", className)} style={background}>
        <div className="absolute inset-0 flex items-start justify-center gap-[4%] pt-[7%]">
          {screens.slice(0, 2).map((m, i) => (
            <div key={m.id} data-depth style={depth(i ? 26 : 14, 3)} className="w-[30%]">
              <Phone media={m} className={i === 0 ? "-rotate-3" : "translate-y-[-3%] rotate-3"} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden rounded-card bg-line", className)} style={background}>
      <Img media={cover} sizes={sizes ?? "(min-width: 1024px) 50vw, 100vw"} className="transition duration-700 group-hover:scale-[1.03]" />
    </div>
  );
}

export function ProjectCard({ project, index, tall }: { project: Project; index: number; tall?: boolean }) {
  const href = projectHref(project);
  const external = !project.hasCaseStudy && Boolean(project.liveUrl);
  return (
    <Link
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      data-cats={(project.categories ?? []).join(" ")}
      data-cursor={external ? "Visit site" : "View case"}
      data-reveal
      className="group flex flex-col gap-4"
    >
      <ProjectVisual project={project} className={tall ? "aspect-[4/3]" : "aspect-[16/11]"} />
      <div className="flex items-center justify-between gap-4">
        <Mono className="text-ink-2">
          {String(index + 1).padStart(2, "0")} · {[project.kind === "agency" ? project.agency : null, project.sector].filter(Boolean).join(" · ")}
        </Mono>
        <Mono>{project.year}</Mono>
      </div>
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-[26px] font-bold tracking-[-0.04em] lg:text-[32px]">{project.title}</h3>
        <span className="grid size-11 place-items-center rounded-full border-[1.5px] border-line transition group-hover:border-ink group-hover:bg-ink group-hover:text-lime">
          <Icon name="arrow-up-right" />
        </span>
      </div>
      <p className="text-[16px] leading-relaxed text-ink-2">{project.summary}</p>
      <p className="inline-flex items-center gap-2 text-[13px] font-semibold text-muted">
        <Icon name={project.kind === "agency" ? "building" : "sparkles"} size={14} />
        {project.kind === "agency" ? `${credit(project)} — ${project.role}` : project.role}
      </p>
    </Link>
  );
}

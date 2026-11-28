import type { ReactNode } from "react";
import { media, paragraphs } from "@/lib/cms";
import type { Project } from "@/payload-types";
import { Phone } from "./devices";
import { Icon, type IconName, Img, Mono, cn } from "./ui";

type Sections = NonNullable<Project["sections"]>;
type Section = Sections[number];
type Of<T extends Section["blockType"]> = Extract<Section, { blockType: T }>;

/** Two-column section: number + label in the margin, content on the right. */
function Frame({ index, label, title, accent, children, wide }: { index: number; label?: string | null; title?: string | null; accent: string; children?: ReactNode; wide?: boolean }) {
  return (
    <section data-reveal className="wrap grid gap-6 pt-20 lg:grid-cols-[300px_1fr] lg:gap-16 lg:pt-28">
      <div className="flex flex-col gap-2.5">
        <p className="mono text-[13px]" style={{ color: accent }}>
          {String(index).padStart(2, "0")}
        </p>
        {label ? <p className="text-[15px] font-bold text-ink-2">{label}</p> : null}
      </div>
      <div className={cn("flex min-w-0 flex-col gap-8", wide && "lg:col-span-1")}>
        {title ? <h2 className="text-[32px] leading-[1.06] font-bold tracking-[-0.042em] lg:text-[48px]">{title}</h2> : null}
        {children}
      </div>
    </section>
  );
}

const Body = ({ text, size = "lg" }: { text?: string | null; size?: "lg" | "md" }) => (
  <>
    {paragraphs(text).map((p, i) => (
      <p key={i} className={cn("max-w-[820px] text-ink-2", size === "lg" ? "text-[18px] leading-[1.6] lg:text-[19px]" : "text-[16px] leading-[1.55]")}>
        {p}
      </p>
    ))}
  </>
);

function TextBlock({ block, index, accent }: { block: Of<"text">; index: number; accent: string }) {
  return (
    <Frame index={index} label={block.label} title={block.title} accent={accent}>
      <Body text={block.body} />
    </Frame>
  );
}

function QuoteBlock({ block, index, accent }: { block: Of<"quote">; index: number; accent: string }) {
  return (
    <Frame index={index} label={block.label} accent={accent}>
      <blockquote className="flex flex-col gap-4">
        <p className="font-serif text-[36px] leading-[1.04] tracking-[-0.01em] lg:text-[60px]">{block.text}</p>
        {block.attribution ? <footer className="mono text-muted">{block.attribution}</footer> : null}
      </blockquote>
    </Frame>
  );
}

function CardsBlock({ block, index, accent }: { block: Of<"cards">; index: number; accent: string }) {
  return (
    <Frame index={index} label={block.label} title={block.title} accent={accent}>
      <div className="grid gap-4 md:grid-cols-3">
        {(block.items ?? []).map((item) => (
          <div key={item.id} className="flex flex-col gap-3 rounded-[22px] border border-line bg-white p-6">
            <span className="grid size-11 place-items-center rounded-full" style={{ background: `${accent}22`, color: accent }}>
              <Icon name={(item.icon as IconName) || "sparkles"} size={20} />
            </span>
            <h3 className="text-lg font-bold">{item.title}</h3>
            {item.text ? <p className="text-[15px] leading-relaxed text-muted">{item.text}</p> : null}
          </div>
        ))}
      </div>
    </Frame>
  );
}

function ListBlock({ block, index, accent }: { block: Of<"list">; index: number; accent: string }) {
  return (
    <Frame index={index} label={block.label} title={block.title} accent={accent}>
      <ol className="border-t-[1.5px] border-ink">
        {(block.items ?? []).map((item, i) => (
          <li key={item.id} className="grid gap-3 border-b border-line py-6 md:grid-cols-[56px_320px_1fr] md:gap-10">
            <span className="font-serif text-[36px] leading-none italic" style={{ color: accent }}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="text-[20px] font-bold tracking-tight lg:text-[22px]">{item.title}</h3>
            {item.text ? <p className="text-[16px] leading-[1.55] text-ink-2">{item.text}</p> : null}
          </li>
        ))}
      </ol>
    </Frame>
  );
}

function GalleryBlock({ block, index, accent }: { block: Of<"gallery">; index: number; accent: string }) {
  const images = (block.images ?? []).map((i) => ({ id: i.id, media: media(i.image), caption: i.caption }));
  const heading = block.label || block.title ? <Frame index={index} label={block.label} title={block.title} accent={accent} /> : null;

  let body: ReactNode;
  if (block.layout === "phones") {
    body = (
      <div className="flex justify-center gap-4 overflow-hidden rounded-panel px-6 py-14 lg:gap-7 lg:py-20" style={{ background: block.background || "#13201F" }}>
        {images.map((img, i) => (
          <Phone key={img.id} media={img.media} className={cn("w-[44%] max-w-[270px]", i % 2 ? "rotate-[1.5deg]" : "-rotate-2", i > 1 && "hidden md:block")} />
        ))}
      </div>
    );
  } else if (block.layout === "posters") {
    body = (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {images.map((img) => (
          <figure key={img.id} className="relative aspect-[9/16] overflow-hidden rounded-[22px] bg-line">
            <Img media={img.media} sizes="(min-width: 1024px) 25vw, 50vw" />
            <span className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink">
              <Icon name="play" size={20} />
            </span>
          </figure>
        ))}
      </div>
    );
  } else {
    body = (
      <div className={cn("grid gap-5", block.layout === "split" && "md:grid-cols-2")}>
        {images.map((img) => (
          <figure key={img.id} className="flex flex-col gap-3">
            <div className="relative overflow-hidden rounded-[24px] border border-line bg-white" style={{ aspectRatio: img.media?.width && img.media?.height ? `${img.media.width}/${img.media.height}` : "16/10" }}>
              <Img media={img.media} sizes={block.layout === "split" ? "(min-width: 768px) 50vw, 100vw" : "100vw"} />
            </div>
            {img.caption ? <figcaption className="mono text-[11px] text-muted">{img.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
    );
  }
  return (
    <>
      {heading}
      <div data-reveal className="wrap flex flex-col gap-4 pt-10 lg:pt-12">
        {body}
        {block.caption ? <Mono className="text-[11px]">{block.caption}</Mono> : null}
      </div>
    </>
  );
}

function SwatchesBlock({ block, index, accent }: { block: Of<"swatches">; index: number; accent: string }) {
  const light = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150;
  };
  return (
    <Frame index={index} label={block.label} title={block.title} accent={accent}>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {(block.items ?? []).map((s) => (
          <div key={s.id} className="flex h-[150px] flex-col justify-end gap-1 rounded-[18px] border border-line p-5" style={{ background: s.hex ?? "#000", color: light(s.hex ?? "#000") ? "#13201F" : "#F5F3EE" }}>
            <span className="text-lg font-bold">{s.name}</span>
            <span className="mono text-[10px] tracking-[0.06em] opacity-80">
              {s.hex}
              {s.note ? ` · ${s.note}` : ""}
            </span>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function ArchitectureBlock({ block, index, accent }: { block: Of<"architecture">; index: number; accent: string }) {
  return (
    <Frame index={index} label={block.label} title={block.title} accent={accent}>
      <div className="flex flex-col gap-3 rounded-[28px] bg-[#13201F] p-5 lg:p-8">
        <p className="mono text-[11px] text-[#8FC1BB]">Architecture</p>
        {(block.rows ?? []).map((row, r) => (
          <div key={row.id} className="flex flex-col gap-3">
            {r > 0 ? (
              <span className="flex justify-center text-[#8FC1BB]">
                <Icon name="arrow-down" size={18} />
              </span>
            ) : null}
            <div className={cn("grid gap-2.5", (row.nodes?.length ?? 1) > 1 && "grid-cols-2", "md:[grid-template-columns:var(--cols)]")} style={{ ["--cols" as string]: `repeat(${Math.min(row.nodes?.length ?? 1, 4)}, minmax(0, 1fr))` }}>
              {(row.nodes ?? []).map((node) => (
                <div
                  key={node.id}
                  className="flex min-w-0 flex-col gap-1 rounded-[14px] border px-4 py-3.5"
                  style={node.highlight ? { background: `${accent}33`, borderColor: accent } : { background: "#ffffff0d", borderColor: "#ffffff1f" }}
                >
                  <span className="text-[15px] font-bold break-words text-[#F5F3EE]">{node.title}</span>
                  {node.subtitle ? <span className="font-mono text-[11px] leading-snug text-[#F5F3EE]/60">{node.subtitle}</span> : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {block.decisions?.length ? (
        <dl className="border-t-[1.5px] border-ink">
          {block.decisions.map((d) => (
            <div key={d.id} className="grid gap-2 border-b border-line py-5 md:grid-cols-[320px_1fr] md:gap-10">
              <dt className="text-[18px] font-bold">{d.title}</dt>
              <dd className="text-[15px] leading-[1.55] text-ink-2">{d.text}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </Frame>
  );
}

function StatsBlock({ block, index, accent }: { block: Of<"stats">; index: number; accent: string }) {
  return (
    <Frame index={index} label={block.label} title={block.title} accent={accent}>
      <dl className="grid grid-cols-2 border-t border-line pt-7 lg:grid-cols-4">
        {(block.items ?? []).map((s, i) => (
          <div key={s.id} className={cn("flex flex-col gap-1.5 py-3 lg:px-6", i > 0 && "lg:border-l lg:border-line", i === 0 && "lg:pl-0")}>
            <dt className="order-2 text-[14px] leading-snug text-muted">{s.label}</dt>
            <dd className="text-[40px] font-bold tracking-[-0.05em] lg:text-[44px]" style={i === 0 ? { color: accent } : undefined}>
              {s.value}
            </dd>
          </div>
        ))}
      </dl>
    </Frame>
  );
}

function StatusBlock({ block, index, accent }: { block: Of<"status">; index: number; accent: string }) {
  return (
    <Frame index={index} label={block.label} title={block.title} accent={accent}>
      <div className="grid gap-4 md:grid-cols-2">
        {(block.items ?? []).map((item) => (
          <div key={item.id} className={cn("flex flex-col gap-3 rounded-[24px] p-7", item.state === "done" ? "bg-[#E2F1E8]" : "bg-[#FBEFD6]")}>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-3 py-1">
              <span className={cn("size-[7px] rounded-full", item.state === "done" ? "bg-[#1E7A4C]" : "bg-[#A86A12]")} />
              <span className={cn("mono text-[11px]", item.state === "done" ? "text-[#1E7A4C]" : "text-[#A86A12]")}>{item.state === "done" ? "Done" : "Next"}</span>
            </span>
            <p className="text-[16px] leading-[1.55] text-ink-2">{item.text}</p>
          </div>
        ))}
      </div>
      {block.reflection ? <p className="font-serif text-[24px] leading-[1.2] lg:text-[30px]">{block.reflection}</p> : null}
    </Frame>
  );
}

export function CaseSections({ sections, accent }: { sections: Sections; accent: string }) {
  // Untitled galleries sit between sections without taking a number.
  const numbered = (block: Sections[number]) => block.blockType !== "gallery" || Boolean(block.label || block.title);
  return (
    <>
      {sections.map((block, i) => {
        const props = { index: sections.slice(0, i + 1).filter(numbered).length, accent };
        switch (block.blockType) {
          case "text":
            return <TextBlock key={block.id} block={block} {...props} />;
          case "quote":
            return <QuoteBlock key={block.id} block={block} {...props} />;
          case "cards":
            return <CardsBlock key={block.id} block={block} {...props} />;
          case "list":
            return <ListBlock key={block.id} block={block} {...props} />;
          case "gallery":
            return <GalleryBlock key={block.id} block={block} {...props} />;
          case "swatches":
            return <SwatchesBlock key={block.id} block={block} {...props} />;
          case "architecture":
            return <ArchitectureBlock key={block.id} block={block} {...props} />;
          case "stats":
            return <StatsBlock key={block.id} block={block} {...props} />;
          case "status":
            return <StatusBlock key={block.id} block={block} {...props} />;
          default:
            return null;
        }
      })}
    </>
  );
}

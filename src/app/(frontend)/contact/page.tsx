import type { Metadata } from "next";
import { CopyButton, LocalTime } from "@/components/client";
import { ContactForm } from "@/components/contact-form";
import { SiteHeader } from "@/components/site";
import { Icon, Mono } from "@/components/ui";
import { getContact, getSettings, lines } from "@/lib/cms";
import { share } from "@/lib/share";

export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getSettings();
  return { title: "Contact", description: "Tell me what you’re building. I read every brief myself.", ...share("/contact", name) };
}

export default async function ContactPage() {
  const [contact, settings] = await Promise.all([getContact(), getSettings()]);
  return (
    <>
      <SiteHeader settings={settings} />
      <main id="main">
        <section className="wrap grid gap-14 pt-14 pb-24 lg:grid-cols-[1fr_620px] lg:gap-20 lg:pt-[88px] lg:pb-32">
          <div className="flex flex-col gap-9">
            <Mono className="text-ink-2">Contact</Mono>
            <h1 className="text-[44px] leading-[0.98] font-bold tracking-[-0.048em] lg:text-[96px]">
              {contact.title} <span className="block font-serif font-normal tracking-normal text-ink-2 italic">{contact.titleAccent}</span>
            </h1>
            {contact.lead ? <p className="max-w-[520px] text-[17px] leading-relaxed text-ink-2 lg:text-[19px]">{contact.lead}</p> : null}
            <div className="flex flex-col gap-4 rounded-[28px] bg-ink p-7 text-white">
              <Mono className="text-[11px] text-white/40">Drop me a line</Mono>
              <a href={`mailto:${settings.email}`} className="text-[22px] font-semibold tracking-tight break-all hover:text-lime lg:text-[34px]">
                {settings.email}
              </a>
              <div className="flex flex-wrap gap-2.5">
                <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2 rounded-full bg-lime px-4.5 py-3 text-sm font-bold text-ink">
                  Send an email <Icon name="arrow-up-right" size={15} />
                </a>
                <CopyButton text={settings.email} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4.5 py-3 text-sm font-semibold text-white" />
              </div>
            </div>
            <dl className="grid grid-cols-3 border-t border-line">
              <div className="flex flex-col gap-1.5 pt-5">
                <dt className="mono text-[10.5px] text-muted">Elsewhere</dt>
                <dd className="flex flex-wrap gap-x-2 text-[15px] font-semibold">
                  {(settings.socials ?? []).map((s) => (
                    <a key={s.id ?? s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      {s.label}
                    </a>
                  ))}
                </dd>
              </div>
              <div className="flex flex-col gap-1.5 border-l border-line pt-5 pl-5">
                <dt className="mono text-[10.5px] text-muted">Based in</dt>
                <dd className="text-[15px] font-semibold">{settings.location}</dd>
              </div>
              <div className="flex flex-col gap-1.5 border-l border-line pt-5 pl-5">
                <dt className="mono text-[10.5px] text-muted">Local time</dt>
                <dd className="text-[15px] font-semibold">
                  <LocalTime timezone={settings.timezone || "Africa/Lagos"} />
                </dd>
              </div>
            </dl>
          </div>
          <div className="lg:pt-2">
            <ContactForm needs={lines(contact.needs)} timelines={lines(contact.timelines)} note={contact.formNote} thanks={contact.thanks} />
          </div>
        </section>

        {contact.steps?.length ? (
          <section className="border-t border-line bg-white py-24 lg:py-28">
            <div className="wrap flex flex-col gap-9">
              <div className="flex flex-col gap-2.5">
                <Mono className="text-ink-2">What happens next</Mono>
                <h2 className="text-[32px] font-bold tracking-[-0.04em] lg:text-[44px]">Three steps, no surprises.</h2>
              </div>
              <ol className="grid gap-6 md:grid-cols-3">
                {contact.steps.map((step, i) => (
                  <li key={step.id} className={`flex flex-col gap-3.5 border-t-[3px] pt-6 ${i === 0 ? "border-ink" : "border-line"}`}>
                    <span className={`font-serif text-[44px] leading-none italic ${i === 0 ? "text-ink" : "text-faint"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-[26px] font-bold tracking-tight">{step.title}</span>
                    {step.text ? <span className="text-[16px] leading-relaxed text-ink-2">{step.text}</span> : null}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        ) : null}
      </main>
    </>
  );
}

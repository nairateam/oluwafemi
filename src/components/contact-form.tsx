"use client";

import { useActionState, useState } from "react";
import { type BriefState, sendBrief } from "@/app/(frontend)/contact/actions";
import { Icon, cn } from "./ui";

const field = "w-full rounded-[14px] border border-line bg-paper px-4 text-[15px] text-ink outline-none transition placeholder:text-[#A5A29A] focus:border-ink";

function Choice({ name, options }: { name: string; options: string[] }) {
  const [value, setValue] = useState(options[0] ?? "");
  return (
    <div className="flex flex-wrap gap-2">
      <input type="hidden" name={name} value={value} />
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => setValue(option)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2.5 text-sm font-semibold transition",
            value === option ? "border-ink bg-ink text-white" : "border-line text-ink hover:border-ink",
          )}
        >
          {value === option ? <Icon name="check" size={14} className="text-lime" /> : null}
          {option}
        </button>
      ))}
    </div>
  );
}

export function ContactForm({ needs, timelines, note, thanks }: { needs: string[]; timelines: string[]; note?: string | null; thanks?: string | null }) {
  const [state, action, pending] = useActionState<BriefState, FormData>(sendBrief, { ok: false });

  if (state.ok) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-[32px] border border-line bg-white p-10">
        <span className="grid size-12 place-items-center rounded-full bg-lime">
          <Icon name="check" size={22} />
        </span>
        <h2 className="text-[28px] font-bold tracking-tight">Brief sent.</h2>
        <p className="text-[16px] leading-relaxed text-ink-2">{thanks}</p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-6 rounded-[32px] border border-line bg-white p-6 lg:p-10">
      <div className="flex items-center justify-between">
        <h2 className="text-[26px] font-bold tracking-tight lg:text-[28px]">Start a project</h2>
        <span className="mono text-[11px] text-muted">~2 min</span>
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Your name
          <input name="name" autoComplete="name" required className={cn(field, "h-[52px]")} placeholder="Ada Okafor" aria-invalid={Boolean(state.errors?.name)} />
          {state.errors?.name ? <span className="text-[13px] font-medium text-[#B93A28]">{state.errors.name}</span> : null}
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Email
          <input name="email" type="email" autoComplete="email" required className={cn(field, "h-[52px]")} placeholder="you@company.com" aria-invalid={Boolean(state.errors?.email)} />
          {state.errors?.email ? <span className="text-[13px] font-medium text-[#B93A28]">{state.errors.email}</span> : null}
        </label>
      </div>
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm font-semibold">What do you need?</legend>
        <Choice name="need" options={needs} />
      </fieldset>
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm font-semibold">Timeline</legend>
        <Choice name="timeline" options={timelines} />
      </fieldset>
      <label className="flex flex-col gap-2 text-sm font-semibold">
        Tell me about it
        <textarea
          name="message"
          rows={5}
          required
          className={cn(field, "resize-y py-4")}
          placeholder="What are you building, who is it for, and where are you stuck?"
          aria-invalid={Boolean(state.errors?.message)}
        />
        {state.errors?.message ? <span className="text-[13px] font-medium text-[#B93A28]">{state.errors.message}</span> : null}
      </label>
      {state.message ? <p className="text-[14px] text-[#B93A28]">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-ink text-[16px] font-bold text-white transition hover:bg-black disabled:opacity-60">
        {pending ? "Sending…" : "Send brief"} <Icon name="arrow-right" size={17} className="text-lime" />
      </button>
      {note ? <p className="text-[13px] leading-relaxed text-muted">{note}</p> : null}
    </form>
  );
}

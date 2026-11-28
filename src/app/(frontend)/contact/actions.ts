"use server";

import config from "@payload-config";
import { getPayload } from "payload";

export type BriefState = { ok: boolean; message?: string; errors?: Partial<Record<"name" | "email" | "message", string>> };

const clean = (value: FormDataEntryValue | null, max = 2000) => String(value ?? "").trim().slice(0, max);

/** Saves a brief from the contact form as an enquiry (Inbox in the CMS). */
export async function sendBrief(_prev: BriefState, form: FormData): Promise<BriefState> {
  // Honeypot: real people never fill the hidden "website" field.
  if (clean(form.get("website"))) return { ok: true };

  const name = clean(form.get("name"), 120);
  const email = clean(form.get("email"), 200);
  const message = clean(form.get("message"), 5000);
  const errors: BriefState["errors"] = {};
  if (!name) errors.name = "Tell me your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter an email address I can reply to.";
  if (message.length < 10) errors.message = "A sentence or two about the project, please.";
  if (Object.keys(errors).length) return { ok: false, errors };

  try {
    const payload = await getPayload({ config });
    await payload.create({
      collection: "enquiries",
      overrideAccess: true,
      data: { name, email, message, need: clean(form.get("need"), 80), timeline: clean(form.get("timeline"), 80), status: "new" },
    });
    return { ok: true };
  } catch (error) {
    console.error("Saving a brief failed:", error);
    return { ok: false, message: "Something went wrong sending that. Please email me instead." };
  }
}

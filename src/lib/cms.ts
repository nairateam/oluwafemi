import config from "@payload-config";
import { cacheLife, cacheTag } from "next/cache";
import { getPayload, type Where } from "payload";
import type { Media, Project } from "@/payload-types";
import { CMS_TAGS } from "@/payload/hooks/revalidate";

/*
 * Cached readers for CMS content (Payload Local API, no HTTP). Each is tagged, so the
 * afterChange hooks in src/payload/hooks/revalidate.ts clear exactly what changed.
 * Only published projects are returned.
 */

const payload = () => getPayload({ config });
const published: Where = { _status: { equals: "published" } };

export async function getSettings() {
  "use cache";
  cacheTag(CMS_TAGS.all, CMS_TAGS.settings);
  cacheLife("max");
  return (await payload()).findGlobal({ slug: "settings", depth: 0 });
}

export async function getHome() {
  "use cache";
  cacheTag(CMS_TAGS.all, CMS_TAGS.home, CMS_TAGS.projects);
  cacheLife("max");
  return (await payload()).findGlobal({ slug: "home", depth: 2 });
}

export async function getAbout() {
  "use cache";
  // Projects too: the toolkit links to them by title.
  cacheTag(CMS_TAGS.all, CMS_TAGS.about, CMS_TAGS.projects);
  cacheLife("max");
  return (await payload()).findGlobal({ slug: "about", depth: 1 });
}

export async function getContact() {
  "use cache";
  cacheTag(CMS_TAGS.all, CMS_TAGS.contact);
  cacheLife("max");
  return (await payload()).findGlobal({ slug: "contact", depth: 0 });
}

export async function getProjects() {
  "use cache";
  cacheTag(CMS_TAGS.all, CMS_TAGS.projects);
  cacheLife("max");
  const { docs } = await (await payload()).find({ collection: "projects", where: published, sort: "order", limit: 100, depth: 1 });
  return docs;
}

export async function getProject(slug: string) {
  "use cache";
  cacheTag(CMS_TAGS.all, CMS_TAGS.projects);
  cacheLife("max");
  const { docs } = await (await payload()).find({
    collection: "projects",
    where: { and: [{ slug: { equals: slug } }, published] },
    limit: 1,
    depth: 2,
  });
  return docs[0] ?? null;
}

export async function getExperience() {
  "use cache";
  cacheTag(CMS_TAGS.all, CMS_TAGS.experience);
  cacheLife("max");
  const { docs } = await (await payload()).find({ collection: "experience", sort: "order", limit: 50, depth: 0 });
  return docs;
}

/* ---------- helpers ---------- */

/** A populated upload, or null when it's only an id (or missing). */
export function media(value: unknown): Media | null {
  return value && typeof value === "object" && "url" in value ? (value as Media) : null;
}

/** Populated projects from a relationship field. */
export function projects(value: unknown): Project[] {
  return Array.isArray(value) ? value.filter((p): p is Project => Boolean(p) && typeof p === "object" && "slug" in p) : [];
}

/** Lines from a textarea (one per line), trimmed and non-empty. */
export const lines = (value?: string | null) => (value ?? "").split("\n").map((s) => s.trim()).filter(Boolean);

/** Paragraphs from a textarea (blank line between them). */
export const paragraphs = (value?: string | null) => (value ?? "").split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);

/** “Built at NativeBrands”, “Independent”, “My startup”. */
export function credit(project: Pick<Project, "kind" | "agency">) {
  if (project.kind === "startup") return "My startup";
  if (project.kind === "independent") return "Independent";
  return project.agency ? `Built at ${project.agency}` : "Agency";
}

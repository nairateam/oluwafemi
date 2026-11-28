import { revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook, PayloadRequest } from "payload";

// Cache tags used by the cached readers in src/lib/cms.ts.
export const CMS_TAGS = {
  all: "cms",
  projects: "projects",
  experience: "experience",
  home: "global:home",
  about: "global:about",
  contact: "global:contact",
  settings: "global:settings",
} as const;

// Expire immediately, so the very next request shows the edit.
function expire(req: PayloadRequest, tags: string[]) {
  // The seed passes this flag: there is no Next cache outside a request.
  if (req.context?.disableRevalidate) return;
  for (const tag of tags) {
    try {
      revalidateTag(tag, { expire: 0 });
    } catch {
      // Not inside a Next.js request (e.g. `payload run`).
    }
  }
}

export function revalidateCollection(tag: string) {
  const afterChange: CollectionAfterChangeHook = ({ req }) => expire(req, [tag]);
  const afterDelete: CollectionAfterDeleteHook = ({ req }) => expire(req, [tag]);
  return { afterChange: [afterChange], afterDelete: [afterDelete] };
}

export function revalidateGlobal(tag: string): GlobalAfterChangeHook {
  return ({ req }) => expire(req, [tag]);
}

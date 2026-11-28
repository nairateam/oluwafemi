import path from "node:path";
import { fileURLToPath } from "node:url";
import type { CollectionConfig } from "payload";
import { anyone, loggedIn, publishedOrLoggedIn } from "../access";
import { caseBlocks } from "../blocks";
import { colorField, slugField } from "../fields";
import { CMS_TAGS, revalidateCollection } from "../hooks/revalidate";
import { cloudinaryConfigFromEnv } from "../storage/cloudinary";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/*
 * Admin groups (the left-hand menu):
 *   Work     projects and experience
 *   Inbox    enquiries from the contact form
 *   Library  images
 *   Pages    home, about, contact (globals)
 *   Settings site settings and users
 */

export const Users: CollectionConfig = {
  slug: "users",
  admin: { useAsTitle: "email", group: "Settings", defaultColumns: ["name", "email", "updatedAt"] },
  auth: true,
  fields: [{ name: "name", type: "text" }],
};

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Media", plural: "Media" },
  admin: { group: "Library", defaultColumns: ["filename", "alt", "mimeType", "updatedAt"], description: "Screenshots, photos, posters and short films used across the site." },
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  // Any page may show a changed image, so an edit clears everything.
  hooks: revalidateCollection(CMS_TAGS.all),
  upload: {
    // Files live on Cloudinary when it is configured (see payload.config.ts), else in ./media.
    // Payload also checks this folder for name clashes, so with Cloudinary it points at an
    // empty folder; otherwise leftover local files would rename uploads to "name-1.ext".
    staticDir: path.resolve(dirname, cloudinaryConfigFromEnv() ? "../../../.media-cloudinary" : "../../../media"),
    // Images, plus MP4/WebM films (played from a highlight's play button).
    mimeTypes: ["image/*", "video/mp4", "video/webm"],
    focalPoint: true,
  },
  fields: [
    { name: "alt", type: "text", required: true, admin: { description: "Describe the image (or film) for screen readers." } },
  ],
};

export const Projects: CollectionConfig = {
  slug: "projects",
  admin: {
    group: "Work",
    useAsTitle: "title",
    defaultColumns: ["title", "kind", "year", "featured", "_status", "updatedAt"],
    listSearchableFields: ["title", "summary"],
    description: "Everything on the Work page. Turn on “Case study” to give a project its own page.",
    preview: (doc) => (doc?.slug ? `/work/${doc.slug}` : null),
  },
  defaultSort: "order",
  access: { read: publishedOrLoggedIn, create: loggedIn, update: loggedIn, delete: loggedIn },
  versions: { drafts: { autosave: { interval: 1500 } }, maxPerDoc: 25 },
  hooks: revalidateCollection(CMS_TAGS.projects),
  fields: [
    {
      type: "row",
      fields: [
        { name: "title", type: "text", required: true, admin: { width: "60%" } },
        { name: "year", type: "text", required: true, defaultValue: "2026", admin: { width: "20%" } },
        { name: "order", type: "number", required: true, defaultValue: 10, admin: { width: "20%", description: "Lower comes first." } },
      ],
    },
    {
      type: "tabs",
      tabs: [
        {
          label: "Card",
          description: "How the project appears on the home and Work pages.",
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "kind",
                  type: "select",
                  required: true,
                  defaultValue: "agency",
                  admin: { width: "34%", description: "Who it was built for." },
                  options: [
                    { label: "My startup", value: "startup" },
                    { label: "Independent", value: "independent" },
                    { label: "Agency", value: "agency" },
                  ],
                },
                {
                  name: "agency",
                  type: "text",
                  defaultValue: "NativeBrands",
                  admin: { width: "33%", condition: (_, s) => s?.kind === "agency", description: "Credited on the card." },
                },
                {
                  name: "categories",
                  type: "select",
                  hasMany: true,
                  admin: { width: "33%", description: "Used by the Work page filters." },
                  options: [
                    { label: "Product", value: "product" },
                    { label: "Commerce", value: "commerce" },
                    { label: "Platforms", value: "platforms" },
                    { label: "Marketing sites", value: "marketing" },
                  ],
                },
              ],
            },
            { name: "sector", type: "text", admin: { description: "Short tag on the card, e.g. “Fintech” or “Agro-trade”." } },
            { name: "summary", type: "textarea", required: true, admin: { description: "One or two sentences: what it is and what changed." } },
            { name: "role", type: "text", required: true, admin: { description: "What you actually did, e.g. “Design + custom WooCommerce theme”." } },
            {
              name: "cover",
              type: "upload",
              relationTo: "media",
              admin: { description: "Landscape image. With the Devices mockup it is the screen in the browser window; a tall full-page screenshot scrolls when hovered." },
            },
            {
              name: "screens",
              type: "upload",
              relationTo: "media",
              hasMany: true,
              admin: { description: "Phone screenshots at 390 × 844 (or taller, to scroll on hover). The first goes in the phone; the Phones mockup shows two." },
            },
            {
              name: "logo",
              type: "upload",
              relationTo: "media",
              admin: { description: "Optional light wordmark, shown instead of the title on the home page feature panel." },
            },
            {
              name: "mockup",
              type: "group",
              admin: { description: "How the cover is presented on cards and the home page." },
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "layout",
                      type: "select",
                      required: true,
                      defaultValue: "image",
                      admin: { width: "33%" },
                      options: [
                        { label: "Image as it is", value: "image" },
                        { label: "Devices: browser + phone", value: "devices" },
                        { label: "Phones", value: "phones" },
                      ],
                    },
                    colorField("shape", "Shape colour", undefined, "Optional large circle behind the devices, e.g. #F4C443."),
                    { name: "backdrop", type: "upload", relationTo: "media", admin: { width: "33%", description: "Optional pattern behind the devices." } },
                  ],
                },
                {
                  type: "row",
                  fields: [
                    { name: "callout", type: "text", admin: { width: "67%", description: "Optional floating label, e.g. “New order · via Google search”." } },
                    {
                      name: "calloutIcon",
                      type: "select",
                      defaultValue: "search",
                      admin: { width: "33%" },
                      options: ["search", "sparkles", "zap", "check", "heart", "globe", "message", "receipt", "package", "shield"].map((value) => ({ label: value, value })),
                    },
                  ],
                },
              ],
            },
            colorField("cardColor", "Card colour", undefined, "Background behind the phones or a logo, e.g. #1F5B3A."),
            {
              type: "row",
              fields: [
                { name: "liveUrl", type: "text", admin: { width: "60%", description: "https://…" } },
                { name: "stack", type: "text", admin: { width: "40%", description: "Comma separated, e.g. Next.js, Payload CMS." } },
              ],
            },
          ],
        },
        {
          label: "Highlights",
          description: "Used where the project is featured on the home page.",
          fields: [
            {
              name: "facts",
              type: "array",
              labels: { singular: "Fact", plural: "Facts" },
              admin: { initCollapsed: true, description: "Label and value pairs, e.g. Role → Founder." },
              fields: [
                { type: "row", fields: [{ name: "label", type: "text", required: true, admin: { width: "30%" } }, { name: "value", type: "text", required: true, admin: { width: "70%" } }] },
              ],
            },
            {
              name: "highlights",
              type: "array",
              admin: { initCollapsed: true, description: "Up to four chapters (e.g. Brand, Product, Platform, Motion), each with an image, a code-style list or a film." },
              maxRows: 4,
              fields: [
                { name: "title", type: "text", required: true },
                { name: "text", type: "textarea" },
                { name: "image", type: "upload", relationTo: "media", admin: { description: "Also the poster when there is a film." } },
                {
                  name: "lines",
                  type: "textarea",
                  admin: { description: "Optional code-style list shown instead of an image: one “key: value” per line, e.g. “web: Next.js 16 · storefronts”." },
                },
                {
                  name: "video",
                  type: "upload",
                  relationTo: "media",
                  filterOptions: { mimeType: { contains: "video" } },
                  admin: { description: "Optional MP4 film. The card gets a play button and opens it in a player." },
                },
              ],
            },
            {
              name: "stats",
              type: "array",
              maxRows: 4,
              admin: { initCollapsed: true },
              fields: [
                { type: "row", fields: [{ name: "value", type: "text", required: true, admin: { width: "30%" } }, { name: "label", type: "text", required: true, admin: { width: "70%" } }] },
              ],
            },
            { name: "pullQuote", type: "textarea", admin: { description: "A line to lead with, e.g. the result." } },
          ],
        },
        {
          label: "Case study",
          description: "The project’s own page at /work/[slug].",
          fields: [
            { name: "hasCaseStudy", label: "This project has a case study page", type: "checkbox", defaultValue: false },
            {
              type: "collapsible",
              label: "Hero",
              admin: { condition: (_, s) => Boolean(s?.hasCaseStudy) },
              fields: [
                { name: "heroEyebrow", type: "text", admin: { description: "e.g. “Case study 01 · My startup”." } },
                { name: "heroTitle", type: "textarea" },
                { name: "heroIntro", type: "textarea" },
                { name: "heroImage", type: "upload", relationTo: "media" },
                {
                  type: "row",
                  fields: [
                    colorField("themeBackground", "Hero background", "#121212"),
                    colorField("themeText", "Hero text", "#F5F3EE"),
                    colorField("themeAccent", "Accent", "#CDF24B"),
                  ],
                },
              ],
            },
            {
              name: "sections",
              type: "blocks",
              blocks: caseBlocks,
              admin: { condition: (_, s) => Boolean(s?.hasCaseStudy), initCollapsed: true },
            },
            {
              name: "nextProject",
              type: "relationship",
              relationTo: "projects",
              admin: { condition: (_, s) => Boolean(s?.hasCaseStudy), description: "Shown at the end of the page." },
            },
          ],
        },
        {
          label: "SEO",
          fields: [
            { name: "metaTitle", type: "text", admin: { description: "Defaults to the project title." } },
            { name: "metaDescription", type: "textarea", admin: { description: "Defaults to the summary." } },
          ],
        },
      ],
    },
    slugField("title"),
    { name: "featured", type: "checkbox", defaultValue: false, admin: { position: "sidebar", description: "Featured projects lead the Work page." } },
  ],
};

export const Experience: CollectionConfig = {
  slug: "experience",
  labels: { singular: "Role", plural: "Experience" },
  admin: { group: "Work", useAsTitle: "company", defaultColumns: ["company", "role", "start", "end"], description: "Shown on the About page, newest first by order." },
  defaultSort: "order",
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  hooks: revalidateCollection(CMS_TAGS.experience),
  fields: [
    { type: "row", fields: [{ name: "company", type: "text", required: true, admin: { width: "50%" } }, { name: "role", type: "text", required: true, admin: { width: "50%" } }] },
    {
      type: "row",
      fields: [
        { name: "start", type: "text", required: true, admin: { width: "25%" } },
        { name: "end", type: "text", admin: { width: "25%", description: "Leave empty for “Now”." } },
        { name: "order", type: "number", defaultValue: 10, admin: { width: "25%" } },
      ],
    },
    { name: "description", type: "textarea" },
  ],
};

export const Enquiries: CollectionConfig = {
  slug: "enquiries",
  labels: { singular: "Enquiry", plural: "Enquiries" },
  admin: {
    group: "Inbox",
    useAsTitle: "name",
    defaultColumns: ["name", "need", "timeline", "status", "createdAt"],
    description: "Briefs sent from the contact form. Mark them replied or archived as you go.",
  },
  defaultSort: "-createdAt",
  // Created by the site's server action (overrideAccess), never through the public API.
  access: { read: loggedIn, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "new",
      admin: { position: "sidebar" },
      options: [
        { label: "New", value: "new" },
        { label: "Replied", value: "replied" },
        { label: "Archived", value: "archived" },
      ],
    },
    { type: "row", fields: [{ name: "name", type: "text", required: true, admin: { width: "50%" } }, { name: "email", type: "email", required: true, admin: { width: "50%" } }] },
    { type: "row", fields: [{ name: "need", type: "text", admin: { width: "50%" } }, { name: "timeline", type: "text", admin: { width: "50%" } }] },
    { name: "message", type: "textarea", required: true },
    { name: "notes", type: "textarea", admin: { description: "Private notes. Never shown on the site." } },
  ],
};

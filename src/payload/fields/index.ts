import type { Field, FieldHook } from "payload";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// Fills the slug from the title until an editor types their own.
const formatSlug =
  (from: string): FieldHook =>
  ({ value, data }) => {
    if (typeof value === "string" && value.trim()) return slugify(value);
    const source = data?.[from];
    return typeof source === "string" ? slugify(source) : value;
  };

export const slugField = (from = "title"): Field => ({
  name: "slug",
  type: "text",
  required: true,
  unique: true,
  index: true,
  admin: {
    position: "sidebar",
    description: "The page address, e.g. /work/maris. Filled in from the title; change it to set your own.",
  },
  hooks: { beforeValidate: [formatSlug(from)] },
});

/** A hex colour (#RRGGBB), validated. */
export const colorField = (name: string, label: string, defaultValue?: string, description?: string): Field => ({
  name,
  label,
  type: "text",
  defaultValue,
  admin: { description: description ?? "A hex colour, e.g. #13201F.", width: "33%" },
  validate: (value: unknown) =>
    !value || /^#[0-9a-f]{6}$/i.test(String(value)) ? true : "Use a 6-digit hex colour like #13201F.",
});

/** Section heading shared by the case-study blocks: a short label (e.g. "The problem") and an optional title. */
export const sectionHeading: Field[] = [
  {
    type: "row",
    fields: [
      { name: "label", type: "text", admin: { width: "35%", description: "Small label in the margin, e.g. “The problem”." } },
      { name: "title", type: "text", admin: { width: "65%", description: "Optional heading for the section." } },
    ],
  },
];

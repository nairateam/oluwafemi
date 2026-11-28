import type { Block } from "payload";
import { colorField, sectionHeading } from "../fields";

/*
 * Sections a case study is built from. Each one renders in
 * src/components/case-sections.tsx; add a block here and a renderer there.
 */

export const TextSection: Block = {
  slug: "text",
  labels: { singular: "Text", plural: "Text sections" },
  imageURL: undefined,
  admin: { group: "Writing" },
  fields: [
    ...sectionHeading,
    {
      name: "body",
      type: "textarea",
      admin: { description: "Leave a blank line between paragraphs." },
    },
  ],
};

export const QuoteSection: Block = {
  slug: "quote",
  labels: { singular: "Quote", plural: "Quotes" },
  admin: { group: "Writing" },
  fields: [
    { name: "label", type: "text", admin: { description: "Optional margin label." } },
    { name: "text", type: "textarea", required: true },
    { name: "attribution", type: "text" },
  ],
};

export const CardsSection: Block = {
  slug: "cards",
  labels: { singular: "Cards", plural: "Cards" },
  admin: { group: "Lists" },
  fields: [
    ...sectionHeading,
    {
      name: "items",
      type: "array",
      minRows: 1,
      maxRows: 6,
      admin: { initCollapsed: true },
      fields: [
        {
          name: "icon",
          type: "select",
          defaultValue: "sparkles",
          options: ["sparkles", "message", "receipt", "package", "shield", "zap", "smartphone", "globe", "heart"].map((v) => ({ label: v, value: v })),
        },
        { name: "title", type: "text", required: true },
        { name: "text", type: "textarea" },
      ],
    },
  ],
};

export const ListSection: Block = {
  slug: "list",
  labels: { singular: "Numbered list", plural: "Numbered lists" },
  admin: { group: "Lists" },
  fields: [
    ...sectionHeading,
    {
      name: "items",
      type: "array",
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        { name: "title", type: "text", required: true },
        { name: "text", type: "textarea" },
      ],
    },
  ],
};

export const GallerySection: Block = {
  slug: "gallery",
  labels: { singular: "Gallery", plural: "Galleries" },
  admin: { group: "Media" },
  fields: [
    ...sectionHeading,
    {
      name: "layout",
      type: "select",
      required: true,
      defaultValue: "full",
      options: [
        { label: "Full width, one image per row", value: "full" },
        { label: "Two side by side", value: "split" },
        { label: "Phone screens on a colour band", value: "phones" },
        { label: "Posters / video covers in a row", value: "posters" },
      ],
    },
    colorField("background", "Band colour", undefined, "For the phone band. Hex, e.g. #FDF2CF."),
    {
      name: "images",
      type: "array",
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        { name: "image", type: "upload", relationTo: "media", required: true },
        { name: "caption", type: "text" },
      ],
    },
    { name: "caption", type: "text", admin: { description: "One caption under the whole gallery." } },
  ],
};

export const SwatchesSection: Block = {
  slug: "swatches",
  labels: { singular: "Colour swatches", plural: "Colour swatches" },
  admin: { group: "Media" },
  fields: [
    ...sectionHeading,
    {
      name: "items",
      type: "array",
      minRows: 1,
      maxRows: 8,
      fields: [
        { type: "row", fields: [{ name: "name", type: "text", required: true, admin: { width: "40%" } }, colorField("hex", "Colour", "#147D78")] },
        { name: "note", type: "text" },
      ],
    },
  ],
};

export const ArchitectureSection: Block = {
  slug: "architecture",
  labels: { singular: "Architecture diagram", plural: "Architecture diagrams" },
  admin: { group: "Engineering" },
  fields: [
    ...sectionHeading,
    {
      name: "rows",
      type: "array",
      minRows: 1,
      admin: { description: "Top to bottom. Each row is one layer; arrows are drawn between rows." },
      fields: [
        {
          name: "nodes",
          type: "array",
          minRows: 1,
          maxRows: 5,
          fields: [
            { name: "title", type: "text", required: true },
            { name: "subtitle", type: "text" },
            { name: "highlight", type: "checkbox", defaultValue: false },
          ],
        },
      ],
    },
    {
      name: "decisions",
      type: "array",
      admin: { description: "Optional: the key decisions behind the diagram." },
      fields: [
        { name: "title", type: "text", required: true },
        { name: "text", type: "textarea" },
      ],
    },
  ],
};

export const StatsSection: Block = {
  slug: "stats",
  labels: { singular: "Stats", plural: "Stats" },
  admin: { group: "Lists" },
  fields: [
    ...sectionHeading,
    {
      name: "items",
      type: "array",
      minRows: 1,
      maxRows: 4,
      fields: [
        { type: "row", fields: [{ name: "value", type: "text", required: true, admin: { width: "30%" } }, { name: "label", type: "text", required: true, admin: { width: "70%" } }] },
      ],
    },
  ],
};

export const StatusSection: Block = {
  slug: "status",
  labels: { singular: "Status", plural: "Status" },
  admin: { group: "Lists" },
  fields: [
    ...sectionHeading,
    {
      name: "items",
      type: "array",
      minRows: 1,
      maxRows: 3,
      fields: [
        {
          name: "state",
          type: "select",
          required: true,
          defaultValue: "done",
          options: [
            { label: "Done", value: "done" },
            { label: "Next", value: "next" },
          ],
        },
        { name: "text", type: "textarea", required: true },
      ],
    },
    { name: "reflection", type: "textarea", admin: { description: "Optional closing thought, shown large." } },
  ],
};

export const caseBlocks: Block[] = [
  TextSection,
  QuoteSection,
  CardsSection,
  ListSection,
  GallerySection,
  SwatchesSection,
  ArchitectureSection,
  StatsSection,
  StatusSection,
];

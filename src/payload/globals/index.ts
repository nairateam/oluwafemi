import type { GlobalConfig } from "payload";
import { anyone, loggedIn } from "../access";
import { CMS_TAGS, revalidateGlobal } from "../hooks/revalidate";

const access = { read: anyone, update: loggedIn };

export const SiteSettings: GlobalConfig = {
  slug: "settings",
  label: "Site settings",
  admin: { group: "Settings", description: "Your name, contact details and availability, used across every page." },
  access,
  hooks: { afterChange: [revalidateGlobal(CMS_TAGS.settings)] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "You",
          fields: [
            { type: "row", fields: [{ name: "name", type: "text", required: true, defaultValue: "Oluwafemi Onabule", admin: { width: "50%" } }, { name: "shortName", type: "text", defaultValue: "Femi", admin: { width: "50%" } }] },
            { name: "role", type: "text", required: true, defaultValue: "Product & design engineer" },
            { type: "row", fields: [{ name: "email", type: "email", required: true, admin: { width: "50%" } }, { name: "location", type: "text", defaultValue: "Lagos, Nigeria", admin: { width: "50%" } }] },
            { type: "row", fields: [{ name: "timezone", type: "text", defaultValue: "Africa/Lagos", admin: { width: "50%", description: "IANA name, for the local time shown on the site." } }, { name: "resumeUrl", type: "text", admin: { width: "50%" } }] },
          ],
        },
        {
          label: "Availability",
          fields: [
            { name: "available", type: "checkbox", defaultValue: true, label: "Open to new work" },
            { name: "availabilityText", type: "text", defaultValue: "Open to select projects", admin: { description: "Shown in the header pill and footer." } },
          ],
        },
        {
          label: "Social",
          fields: [
            {
              name: "socials",
              type: "array",
              admin: { description: "Links shown in the footer and on the contact page." },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "label", type: "text", required: true, admin: { width: "35%" } },
                    { name: "url", type: "text", required: true, admin: { width: "65%" } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Footer & SEO",
          fields: [
            { name: "footerLead", type: "text", defaultValue: "Building something people", admin: { description: "First part of the footer headline." } },
            { name: "footerAccent", type: "text", defaultValue: "should actually use?", admin: { description: "Second part, set in italic." } },
            { name: "seoDescription", type: "textarea", admin: { description: "Default description for search engines and link previews." } },
          ],
        },
      ],
    },
  ],
};

export const HomePage: GlobalConfig = {
  slug: "home",
  label: "Home page",
  admin: { group: "Pages" },
  access,
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateGlobal(CMS_TAGS.home)] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Hero",
          fields: [
            { name: "eyebrow", type: "text", defaultValue: "Product & design engineer — Lagos, Nigeria" },
            { name: "statement", type: "textarea", required: true },
            {
              name: "proof",
              type: "array",
              maxRows: 3,
              labels: { singular: "Proof point", plural: "Proof points" },
              admin: { description: "Three short facts under the statement." },
              fields: [
                { type: "row", fields: [{ name: "label", type: "text", required: true, admin: { width: "30%" } }, { name: "title", type: "text", required: true, admin: { width: "70%" } }] },
                { name: "text", type: "text" },
                { name: "href", type: "text", admin: { description: "Optional link, e.g. /work/maris." } },
              ],
            },
          ],
        },
        {
          label: "Selected work",
          fields: [
            { type: "row", fields: [{ name: "workTitle", type: "text", defaultValue: "Three projects, in depth.", admin: { width: "50%" } }, { name: "workIntro", type: "text", admin: { width: "50%" } }] },
            {
              name: "featured",
              type: "relationship",
              relationTo: "projects",
              hasMany: true,
              maxRows: 3,
              admin: { description: "Shown in depth, in this order. The first gets the large branded panel." },
            },
            { name: "moreTitle", type: "text", defaultValue: "Also shipped" },
            { name: "more", type: "relationship", relationTo: "projects", hasMany: true, admin: { description: "The short list under the featured projects." } },
          ],
        },
        {
          label: "Principles",
          fields: [
            { name: "principlesTitle", type: "text", defaultValue: "Four things I hold myself to." },
            { name: "principlesIntro", type: "text" },
            {
              name: "principles",
              type: "array",
              maxRows: 6,
              admin: { initCollapsed: true },
              fields: [
                { name: "title", type: "text", required: true },
                { name: "text", type: "textarea" },
              ],
            },
          ],
        },
        {
          label: "About teaser",
          fields: [
            { name: "aboutLead", type: "textarea" },
            { name: "aboutText", type: "textarea" },
          ],
        },
      ],
    },
  ],
};

export const AboutPage: GlobalConfig = {
  slug: "about",
  label: "About page",
  admin: { group: "Pages" },
  access,
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateGlobal(CMS_TAGS.about)] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Intro",
          fields: [
            { name: "title", type: "textarea", required: true },
            { name: "intro", type: "textarea", admin: { description: "Leave a blank line between paragraphs." } },
            { name: "portrait", type: "upload", relationTo: "media" },
          ],
        },
        {
          label: "Off the clock",
          fields: [
            { name: "offTitle", type: "text", defaultValue: "The rest of me." },
            { name: "offText", type: "text" },
            {
              name: "photos",
              type: "array",
              maxRows: 4,
              fields: [
                { name: "image", type: "upload", relationTo: "media", required: true },
                { name: "caption", type: "text" },
              ],
            },
          ],
        },
        {
          label: "What I do",
          fields: [
            { name: "servicesTitle", type: "text", defaultValue: "Where I’m useful." },
            {
              name: "services",
              type: "array",
              maxRows: 6,
              fields: [
                { name: "title", type: "text", required: true },
                { name: "text", type: "textarea" },
              ],
            },
          ],
        },
        {
          label: "Toolkit",
          fields: [
            { name: "toolkitTitle", type: "text", defaultValue: "What I reach for." },
            { name: "toolkitIntro", type: "textarea", admin: { description: "Shown beside the title." } },
            {
              name: "toolkit",
              type: "array",
              maxRows: 6,
              admin: { description: "One row per layer of the product, top to bottom." },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "group", type: "text", required: true, admin: { width: "34%" } },
                    { name: "caption", type: "text", admin: { width: "40%", description: "e.g. “What runs in the browser”." } },
                    {
                      name: "icon",
                      type: "select",
                      required: true,
                      defaultValue: "code",
                      admin: { width: "26%" },
                      options: ["design_services", "palette", "brush", "web", "code", "smartphone", "database", "cloud", "storefront", "payments", "campaign", "query_stats"].map((value) => ({ label: value.replace("_", " "), value })),
                    },
                  ],
                },
                {
                  type: "row",
                  fields: [
                    { name: "core", type: "textarea", admin: { width: "50%", description: "Core stack, shown filled. One per line." } },
                    { name: "items", type: "textarea", admin: { width: "50%", description: "Used when the job calls for it. One per line." } },
                  ],
                },
                { name: "usedOn", label: "Used on", type: "relationship", relationTo: "projects", hasMany: true, admin: { description: "Projects this layer shows up in, linked from the row." } },
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const ContactPage: GlobalConfig = {
  slug: "contact",
  label: "Contact page",
  admin: { group: "Pages" },
  access,
  hooks: { afterChange: [revalidateGlobal(CMS_TAGS.contact)] },
  fields: [
    { type: "row", fields: [{ name: "title", type: "text", required: true, defaultValue: "Let’s build something", admin: { width: "60%" } }, { name: "titleAccent", type: "text", defaultValue: "worth using.", admin: { width: "40%" } }] },
    { name: "lead", type: "textarea" },
    {
      type: "collapsible",
      label: "Brief form",
      fields: [
        { name: "needs", type: "textarea", defaultValue: "New product\nOnline store\nWebsite\nRedesign", admin: { description: "“What do you need?” choices, one per line." } },
        { name: "timelines", type: "textarea", defaultValue: "ASAP\n1–2 months\n3+ months\nJust exploring", admin: { description: "Timeline choices, one per line." } },
        { name: "formNote", type: "text", defaultValue: "I reply to every brief. If it’s not a fit, I’ll say so and point you somewhere better." },
        { name: "thanks", type: "text", defaultValue: "Thanks — your brief is in. I read every one myself and will reply soon." },
      ],
    },
    {
      name: "steps",
      type: "array",
      maxRows: 4,
      fields: [
        { name: "title", type: "text", required: true },
        { name: "text", type: "text" },
      ],
    },
  ],
};

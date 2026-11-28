import type { Payload } from "payload";

/*
 * The About page toolkit: one row per layer of the product, top to bottom. “Used on” links
 * to projects by slug, so run this after the projects exist.
 */
export const toolkitIntro =
  "I design the screen, build it and wire up the data, so the tools are grouped by the layer of the product they touch, from what people see down to where the orders live.";

const LAYERS = [
  {
    group: "Design",
    caption: "What people see",
    icon: "design_services",
    core: ["Product & UI", "Design systems"],
    items: ["Brand identity", "Motion", "Prototyping"],
    usedOn: ["maris", "toksmimi-foods"],
  },
  {
    group: "Frontend",
    caption: "What runs in the browser",
    icon: "web",
    core: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    items: ["GSAP", "Lenis"],
    usedOn: ["harvest-prime", "blink", "amaka-jobs", "simple-sfa"],
  },
  {
    group: "Backend & data",
    caption: "What runs on the server",
    icon: "database",
    core: ["Postgres"],
    items: ["NestJS", "Prisma", "Redis · BullMQ", "Better Auth"],
    usedOn: ["maris", "harvest-prime"],
  },
  {
    group: "Commerce & CMS",
    caption: "Where orders and content live",
    icon: "storefront",
    core: ["WooCommerce", "Payload"],
    items: ["WordPress", "Paystack", "Stripe", "Strapi"],
    usedOn: ["toksmimi-foods", "reelfruit", "sfi-agri", "harvest-prime"],
  },
] as const;

export async function toolkit(payload: Payload) {
  const { docs } = await payload.find({ collection: "projects", limit: 0, depth: 0, draft: true, pagination: false });
  const idOf = (slug: string) => docs.find((p) => p.slug === slug)?.id;
  return LAYERS.map((layer) => ({
    group: layer.group,
    caption: layer.caption,
    icon: layer.icon,
    core: layer.core.join("\n"),
    items: layer.items.join("\n"),
    usedOn: layer.usedOn.map(idOf).filter((id): id is number => typeof id === "number"),
  }));
}

/*
 * Fills a fresh database with the portfolio content from the design: the admin user,
 * images, projects (with the Maris and Toksmimi case studies), experience and every page.
 * Run with `pnpm seed`. Safe to re-run: records are matched (projects by slug, images by
 * file name, roles by company) and updated in place, so nothing is duplicated. Re-running
 * resets that content to this file, so don't run it against a live database you've edited.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPayload, type Payload } from "payload";
import config from "../payload.config";
import { toolkit, toolkitIntro } from "./toolkit";

const imagesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "images");
// A fresh context for every save: the cloud storage plugin keeps per-save state on it, and a
// shared one makes later saves re-upload an earlier file under their own name.
const ctx = () => ({ disableRevalidate: true });

async function upsertAdmin(payload: Payload) {
  const email = process.env.SEED_ADMIN_EMAIL?.trim();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env first.");
  const found = await payload.find({ collection: "users", where: { email: { equals: email } }, limit: 1 });
  if (found.docs[0]) return payload.logger.info(`Admin ${email} already exists; left as it is.`);
  await payload.create({ collection: "users", data: { email, password, name: "Femi Onabule" }, context: ctx() });
  payload.logger.info(`Created admin ${email}.`);
}

const mediaIds: Record<string, number> = {};
async function img(payload: Payload, file: string, alt: string, focal?: { x: number; y: number }) {
  if (mediaIds[file]) return mediaIds[file];
  const base = file.replace(/\.[^.]+$/, "");
  const found = await payload.find({ collection: "media", where: { filename: { like: base } }, limit: 1 });
  const doc = found.docs[0]
    ? await payload.update({ collection: "media", id: found.docs[0].id, data: { alt, ...(focal && { focalX: focal.x, focalY: focal.y }) }, context: ctx() })
    : await payload.create({ collection: "media", data: { alt, ...(focal && { focalX: focal.x, focalY: focal.y }) }, filePath: path.join(imagesDir, file), context: ctx() });
  // Payload sets the focal point to the centre on upload, so apply ours afterwards.
  if (focal && !found.docs[0]) await payload.update({ collection: "media", id: doc.id, data: { focalX: focal.x, focalY: focal.y }, context: ctx() });
  mediaIds[file] = doc.id;
  return doc.id;
}

async function upsertProject(payload: Payload, data: Record<string, unknown> & { slug: string }) {
  const found = await payload.find({ collection: "projects", where: { slug: { equals: data.slug } }, limit: 1, draft: true });
  const values = { ...data, _status: "published" } as never;
  const doc = found.docs[0]
    ? await payload.update({ collection: "projects", id: found.docs[0].id, data: values, context: ctx() })
    : await payload.create({ collection: "projects", data: values, context: ctx() });
  return doc.id;
}

async function seed() {
  const payload = await getPayload({ config });
  await upsertAdmin(payload);

  payload.logger.info("Uploading images…");
  const I = {
    portrait: await img(payload, "portrait.png", "Femi Onabule, smiling, in glasses and a white T-shirt", { x: 50, y: 30 }),
    marisDash: await img(payload, "maris-dashboard.png", "Maris merchant dashboard: sales, orders, a daily sales chart and recent orders"),
    marisEditor: await img(payload, "maris-editor.png", "Maris storefront editor with theme, brand colours and homepage sections"),
    marisMobileHome: await img(payload, "maris-mobile-home.png", "Maris mobile app home: sales summary and orders that need attention"),
    marisMobileOrder: await img(payload, "maris-mobile-order.png", "Maris mobile app: a single order’s details"),
    marisOrders: await img(payload, "maris-orders.png", "Maris orders list with payment and fulfilment status"),
    marisPoster: await img(payload, "maris-motion-poster.jpg", "A Maris storefront: a woman in a hand-dyed adire dress in a garden courtyard", { x: 50, y: 40 }),
    marisLogo: await img(payload, "maris-logo-stone.png", "Maris"),
    marisTide: await img(payload, "maris-tide-teal.png", "The Maris tide pattern: rows of teal waves"),
    marisFilm: await img(payload, "maris-launch-film.mp4", "Maris launch film: a seller’s shop going live, from setup to first order"),
    marisGuide1: await img(payload, "maris-guide-01.jpg", "Maris brand guidelines cover: the awning symbol and wordmark on ink"),
    marisGuide5: await img(payload, "maris-guide-05.jpg", "Brand guidelines page explaining the name Maris, from Amaris"),
    marisReel1: await img(payload, "maris-reel-1.jpg", "Maris launch teaser: Soon, you won’t have to answer this again"),
    marisReel3: await img(payload, "maris-reel-3.jpg", "Maris launch teaser: One sentence. A whole shop."),
    marisHowto1: await img(payload, "maris-howto-1.jpg", "Maris how-to film cover: get paid"),
    marisHowto4: await img(payload, "maris-howto-4.jpg", "Maris how-to film cover: fulfil an order"),
    toksHome: await img(payload, "toks-d-home.jpg", "Toksmimi Foods home page on desktop", { x: 50, y: 0 }),
    toksMHome: await img(payload, "toks-m-home.jpg", "Toksmimi Foods home page on a phone"),
    toksMProduct: await img(payload, "toks-m-product.jpg", "Choosing a size for Olu Olu Palm Oil on a phone"),
    toksMDrawer: await img(payload, "toks-m-drawer.jpg", "The Toksmimi basket drawer with two items"),
    toksMCheckout: await img(payload, "toks-m-checkout.jpg", "Toksmimi checkout with Google Pay and Link"),
    toksMBanner: await img(payload, "toks-m-banner.jpg", "Toksmimi’s cookie consent banner on a phone"),
    harvest: await img(payload, "harvest-hero.jpg", "Harvest Prime home page: Every harvest walks a path", { x: 40, y: 50 }),
    harvestM: await img(payload, "harvest-m.jpg", "Harvest Prime home page on a phone"),
    sfi: await img(payload, "sfi.png", "SFI Agri home page"),
    blink: await img(payload, "blink.webp", "Bl!nk landing page with the travel card"),
    reelfruit: await img(payload, "reelfruit.png", "ReelFruit online store"),
    amaka: await img(payload, "amaka.png", "Amaka Jobs home page"),
    sfa: await img(payload, "sfa.png", "Simple SFA marketing site"),
    workspace: await img(payload, "about-workspace.jpg", "My desk: monitors and keyboard lit in blue"),
    studio: await img(payload, "about-studio.jpg", "Recording at a studio microphone, in black and white"),
    church: await img(payload, "about-church.jpg", "A church service with a cross on the screen"),
    dog: await img(payload, "about-bully.jpg", "Bully, a small white dog"),
  };

  payload.logger.info("Projects…");
  const common = { _status: "published" };
  const harvestId = await upsertProject(payload, {
    ...common,
    slug: "harvest-prime",
    title: "Harvest Prime",
    year: "2026",
    order: 3,
    kind: "agency",
    agency: "NativeBrands",
    categories: ["marketing", "platforms"],
    sector: "Agro-trade",
    featured: true,
    summary:
      "Built at NativeBrands Digital Agency for a Nigerian farm and export company. I engineered it on Next.js 16 with Payload CMS 3 running inside the same app: every page is a stack of blocks the client’s team edits themselves, publishing refreshes cached pages instantly, and the motion respects reduced-motion settings.",
    role: "Next.js 16 + Payload CMS build",
    cover: I.harvest,
    screens: [I.harvestM],
    cardColor: "#0B3B28",
    mockup: { layout: "devices", shape: "#1C5A3A", callout: "Edited in Payload · live in seconds", calloutIcon: "zap" },
    liveUrl: "https://harvest-prime.vercel.app",
    stack: "Next.js 16, Payload CMS 3, Postgres, Cloudinary, GSAP · Lenis",
    hasCaseStudy: false,
  });

  const toksId = await upsertProject(payload, {
    slug: "toksmimi-foods",
    title: "Toksmimi Foods",
    year: "2026",
    order: 2,
    kind: "independent",
    categories: ["commerce"],
    sector: "E-commerce · UK",
    featured: true,
    summary: "A Rochdale grocer’s store that took its first order from Google before handover.",
    role: "Design + custom WooCommerce theme",
    cover: I.toksHome,
    screens: [I.toksMProduct, I.toksMHome],
    cardColor: "#1F5B3A",
    mockup: { layout: "devices", shape: "#F5C242", callout: "New order · via Google search", calloutIcon: "search" },
    liveUrl: "https://toksmimifoods.co.uk",
    stack: "WordPress, WooCommerce, PHP, Stripe",
    pullQuote: "“Its first order came from Google — before I’d even handed the site over.”",
    highlights: [
      { title: "Delivery priced by basket weight", text: "£3.99 up to 2kg, £5.99 over — shown before checkout." },
      { title: "Recipe bundles", text: "“Egusi soup, sorted”: the whole dish in one tap." },
      { title: "One-tap pay", text: "Apple Pay, Google Pay and Link through Stripe." },
      { title: "Consent-first cookies", text: "Audited every cookie; nothing tracks before a yes." },
    ],
    facts: [
      { label: "Role", value: "Design + development, end to end" },
      { label: "Year", value: "2026" },
      { label: "Delivered", value: "Desktop & mobile design · custom WooCommerce theme · launch videos" },
      { label: "Stack", value: "WordPress · WooCommerce · PHP · Stripe" },
    ],
    hasCaseStudy: true,
    heroEyebrow: "Case study 02 · Independent · E-commerce · UK",
    heroTitle: "A grocery store that sold before launch.",
    heroIntro:
      "Toksmimi Foods sells Nigerian and Caribbean groceries from a shop in Rochdale. I designed their online store and built the custom WooCommerce theme that runs it. Its first order came from a Google search — before I’d handed it over.",
    heroImage: I.toksHome,
    themeBackground: "#1F5B3A",
    themeText: "#FFF8EE",
    themeAccent: "#E2531D",
    sections: [
      {
        blockType: "text",
        label: "The brief",
        title: "Make it work like a good market stall.",
        body: "Customers know exactly what they want — egusi, palm oil, crayfish — and they want three things: find it fast, pay fast, and know the delivery cost before they commit. The old site made all three hard.\n\nThe owner also needed a shop they could run themselves, without a developer on call.",
      },
      {
        blockType: "list",
        label: "Key decisions",
        title: "Five decisions that made it sell.",
        items: [
          { title: "Delivery priced by basket weight", text: "£3.99 up to 2kg, £5.99 over, shown in the basket before checkout. No surprises at the last step." },
          { title: "“Egusi soup, sorted”", text: "A recipe hero that adds every ingredient for a dish in one tap — the shop sells meals, not just packets." },
          { title: "One-tap pay", text: "Apple Pay, Google Pay and Link through Stripe, on product pages and at checkout." },
          { title: "A basket you can actually manage", text: "Slide-out drawer with remove, clear-all (two taps, so nobody empties a full basket by accident) and suggestions." },
          { title: "Cookies done properly", text: "I audited every cookie on the live site; analytics wait for consent and the policy lists exactly what’s set." },
        ],
      },
      {
        blockType: "gallery",
        layout: "phones",
        background: "#FDF2CF",
        images: [{ image: I.toksMProduct }, { image: I.toksMDrawer }, { image: I.toksMCheckout }, { image: I.toksMBanner }],
        caption: "Pick a size · basket drawer · one-tap checkout · consent banner — real screens from the live site",
      },
      { blockType: "quote", label: "The result", text: "“The first order came from Google — before I’d even handed the site over.”" },
      {
        blockType: "stats",
        items: [
          { value: "1st", label: "order via Google search, before handover" },
          { value: "0", label: "trackers before the shopper says yes" },
          { value: "2", label: "customer-facing videos: TikTok reel and how-to-shop" },
          { value: "1", label: "dashboard the owner runs without a developer" },
        ],
      },
    ],
    nextProject: harvestId,
    metaDescription: "Designing and building Toksmimi Foods’ online store: weight-priced delivery, recipe bundles, one-tap pay and consent-first cookies.",
  });

  await upsertProject(payload, {
    slug: "maris",
    title: "Maris",
    year: "2026",
    order: 1,
    kind: "startup",
    categories: ["product", "platforms"],
    sector: "Commerce platform",
    featured: true,
    summary: "Online shops for Nigerian businesses — a flat fee, never a cut of sales.",
    role: "Founder — brand, product design and the platform",
    cover: I.marisDash,
    screens: [I.marisMobileHome],
    logo: I.marisLogo,
    mockup: { layout: "devices", backdrop: I.marisTide, callout: "Order paid · ₦36,500", calloutIcon: "check" },
    stack: "Next.js 16, NestJS 12, Prisma, Postgres, BullMQ, Paystack",
    pullQuote:
      "Sellers who live in WhatsApp DMs get a real shop in minutes: card, transfer and USSD checkout that confirms itself, delivery zones that price themselves, and every order in one list. I founded it and own the whole thing — brand, product design and the platform.",
    facts: [
      { label: "Role", value: "Founder · brand, product, engineering" },
      { label: "Status", value: "In development · pre-launch" },
      { label: "Stack", value: "Next.js 16 · NestJS · Prisma · Postgres · BullMQ" },
      { label: "Payments", value: "Paystack — card, transfer, USSD" },
    ],
    highlights: [
      { title: "Brand", text: "Name, awning-and-tide symbol, horizon-cut wordmark and a 34-page guideline.", image: I.marisGuide1 },
      { title: "Product", text: "70 screens: storefronts, onboarding, merchant dashboard and admin.", image: I.marisEditor },
      {
        title: "Platform",
        text: "One Next.js app serves every shop by subdomain; Postgres row-level security keeps each merchant’s data apart.",
        image: I.marisOrders,
        lines: ["web: Next.js 16 · storefronts + dashboard", "api: NestJS · REST + OpenAPI", "db: Postgres RLS · Prisma", "jobs: BullMQ · Redis", "mail: React Email · Resend"].join("\n"),
      },
      { title: "Motion", text: "Launch films and five how-to guides so sellers learn by watching.", image: I.marisPoster, video: I.marisFilm },
    ],
    stats: [
      { value: "70", label: "product screens" },
      { value: "6", label: "packages in the monorepo" },
      { value: "14", label: "tenant-isolation tests" },
      { value: "0%", label: "commission, by design" },
    ],
    hasCaseStudy: true,
    heroEyebrow: "Case study 01 · My startup · In development",
    heroTitle: "Giving Nigerian sellers their awning back.",
    heroIntro:
      "A real online shop in minutes — checkout that confirms itself, delivery that prices itself, every order in one list — for a flat monthly fee and never a cut of sales.",
    heroImage: I.marisPoster,
    themeBackground: "#13201F",
    themeText: "#F5F3EE",
    themeAccent: "#147D78",
    sections: [
      { blockType: "quote", label: "The problem", text: "“Is it available?” At 9am. At 11pm. On a Sunday." },
      {
        blockType: "cards",
        label: "The cost",
        title: "Three ways a sale leaks away.",
        items: [
          { icon: "message", title: "The same question forty times", text: "Price, size, delivery — answered by hand, one DM at a time." },
          { icon: "receipt", title: "Chasing proof of payment", text: "Transfer screenshots that may or may not be real." },
          { icon: "package", title: "Stock in their head", text: "No single list of what sold, what’s left and who’s waiting." },
        ],
      },
      {
        blockType: "list",
        label: "The bet",
        title: "Three decisions that shape everything else.",
        items: [
          { title: "A flat fee, never a cut of sales", text: "A big month should be the seller’s big month. Payments go to the seller through Paystack subaccounts, so Maris never holds customer money." },
          { title: "Phone first, always", text: "Most sellers run their whole business from one phone. The dashboard has a real mobile app layout, not a squeezed desktop." },
          { title: "Built for here", text: "Naira first; card, transfer and USSD through Paystack; delivery zones by Nigerian state; and copy that sounds like a person." },
        ],
      },
      {
        blockType: "text",
        label: "Brand",
        title: "An awning drawn from the tide.",
        body: "Every market day starts when a shopkeeper rolls out the awning: we are open, this is ours, come in. The symbol is that awning — rail and scalloped valance — over the waves of the tide that brings customers.\n\nThe wordmark is Inter Tight, lowercase, cut once by a horizon line through the x-height.",
      },
      { blockType: "gallery", layout: "split", images: [{ image: I.marisGuide1 }, { image: I.marisGuide5 }] },
      {
        blockType: "swatches",
        items: [
          { name: "Teal", hex: "#147D78", note: "The lagoon at dusk" },
          { name: "Ink", hex: "#13201F", note: "The night market" },
          { name: "Stone", hex: "#F5F3EE", note: "Sun-washed walls" },
          { name: "Mist", hex: "#8FC1BB", note: "Spray off the water" },
        ],
      },
      {
        blockType: "text",
        label: "Product",
        title: "70 screens, designed before a line of code.",
        body: "Storefronts, sign-up, a seven-step onboarding that ends in “You’re live”, the merchant dashboard, settings, a mobile app and the admin console.\n\nEvery empty state and error is written the way the brand speaks: “No orders yet. Share your shop link on your WhatsApp status to get your first one.”",
      },
      {
        blockType: "gallery",
        layout: "full",
        images: [{ image: I.marisDash, caption: "Merchant dashboard — one place for every order" }, { image: I.marisEditor, caption: "Storefront editor" }],
      },
      { blockType: "gallery", layout: "phones", background: "#13201F", images: [{ image: I.marisMobileHome }, { image: I.marisMobileOrder }] },
      {
        blockType: "architecture",
        label: "Platform",
        title: "One app for every shop — and no shop can see another’s data.",
        rows: [
          {
            nodes: [
              { title: "usemaris.com", subtitle: "marketing site" },
              { title: "app.", subtitle: "merchant dashboard" },
              { title: "admin.", subtitle: "admin console · 2FA" },
              { title: "{shop}.usemaris.app", subtitle: "every storefront", highlight: true },
            ],
          },
          { nodes: [{ title: "Next.js 16 — one web app", subtitle: "proxy.ts reads the host, resolves the shop through the API and caches it for 60s", highlight: true }] },
          { nodes: [{ title: "NestJS 12 API — REST + OpenAPI", subtitle: "Better Auth sessions · role & store guards · Zod schemas shared with the web app" }] },
          {
            nodes: [
              { title: "Postgres + RLS", subtitle: "FORCE ROW LEVEL SECURITY on every tenant table", highlight: true },
              { title: "Redis · BullMQ", subtitle: "emails, webhooks, scheduled jobs" },
              { title: "Paystack", subtitle: "subaccounts — sellers are paid directly" },
              { title: "Resend · Cloudinary", subtitle: "React Email templates · images" },
            ],
          },
        ],
        decisions: [
          { title: "Two layers of tenant isolation", text: "A Prisma extension injects the shop on every query and refuses cross-shop access; Postgres row-level security enforces it again underneath. The app connects as a role that can’t bypass it." },
          { title: "A bug a test caught", text: "An un-awaited query could run outside its shop’s scope. A tenant-isolation integration test found it before any real data existed; it’s now one of 14 such tests." },
          { title: "Maris never holds customer money", text: "Each shop gets a Paystack subaccount, so payouts go straight to the seller." },
          { title: "Admins can’t skip two-step sign-in", text: "Authenticator app required, and admin powers expire eight hours after sign-in." },
          { title: "Only true content", text: "The marketing site shows no stat, logo or testimonial until it’s real — placeholder claims were removed, not dressed up." },
        ],
      },
      {
        blockType: "text",
        label: "Motion",
        title: "Teaching by showing.",
        body: "Launch teasers for Instagram and TikTok, plus five short how-to films — get paid, set up delivery, add a product, fulfil an order, share your store — so new sellers learn the product by watching it.",
      },
      { blockType: "gallery", layout: "posters", images: [{ image: I.marisReel1 }, { image: I.marisReel3 }, { image: I.marisHowto1 }, { image: I.marisHowto4 }] },
      {
        blockType: "status",
        label: "Where it is now",
        title: "Built, tested, not yet launched.",
        items: [
          { state: "done", text: "Brand kit, all 70 screens built as UI, sign-up, sign-in and password reset, admin two-step sign-in, store resolution and tenant isolation — with lint, types and tests passing across 6 packages." },
          { state: "next", text: "Paystack payments live, image upload, then a closed beta with a handful of WhatsApp and Instagram sellers." },
        ],
        reflection:
          "What I’ve learned so far: deciding what not to build is most of the work. Every “not built from the design” note in the decision log — Instagram import, visit tracking, a fake support number — is a promise I chose not to make yet.",
      },
    ],
    nextProject: toksId,
    metaDescription: "Maris: my startup giving Nigerian sellers a real online shop — brand, 70 product screens and a multi-tenant Next.js + NestJS platform.",
  });

  const simple = [
    { slug: "sfi-agri", title: "SFI Agri", order: 4, kind: "agency", categories: ["platforms"], sector: "Multilingual", summary: "Every word managed in Strapi and auto-translated into French and Arabic with DeepL.", role: "Frontend, CMS & internationalisation", cover: I.sfi, liveUrl: "https://sfiagri.com/en", stack: "Next.js, TypeScript, Strapi, DeepL, GSAP" },
    { slug: "blink", title: "Bl!nk", order: 5, kind: "agency", categories: ["marketing"], sector: "Fintech", summary: "A long, story-heavy page for a Naira travel card that still feels fast to scroll.", role: "Frontend build", cover: I.blink, liveUrl: "https://blink-web-landing.vercel.app/", stack: "Next.js, Tailwind CSS, Lenis" },
    { slug: "reelfruit", title: "ReelFruit", order: 6, kind: "independent", categories: ["commerce"], sector: "E-commerce rescue", summary: "Rebuilt a checkout that was losing sales — Paystack, Interswitch and Lagos-only delivery rules.", role: "WordPress & WooCommerce", cover: I.reelfruit, liveUrl: "https://reelfruit.com/", stack: "WordPress, WooCommerce, PHP, Paystack" },
    { slug: "amaka-jobs", title: "Amaka Jobs", order: 7, kind: "agency", categories: ["platforms"], sector: "Jobs", summary: "Pixel-faithful build of an Africa-focused hiring platform with scroll-driven motion.", role: "Frontend build", cover: I.amaka, liveUrl: "https://amakajobs.com/", stack: "Next.js, TypeScript, GSAP" },
    { slug: "simple-sfa", title: "Simple SFA", order: 8, kind: "agency", categories: ["marketing"], sector: "SaaS", summary: "A multi-page SaaS site with light and dark themes, and motion that doesn’t cost load time.", role: "Frontend build", cover: I.sfa, liveUrl: "https://simplesfa-web.vercel.app/", stack: "Next.js, TypeScript, GSAP" },
  ];
  const moreIds: number[] = [];
  for (const p of simple) moreIds.push(await upsertProject(payload, { ...p, year: "2026", agency: "NativeBrands", hasCaseStudy: false }));
  const marisId = (await payload.find({ collection: "projects", where: { slug: { equals: "maris" } }, limit: 1, draft: true })).docs[0].id;

  payload.logger.info("Experience…");
  const roles = [
    { company: "NativeBrands Digital Agency", role: "Front-End Developer", start: "2024", end: "", order: 1, description: "Sites and platforms for agency clients — including Harvest Prime, SFI Agri, Bl!nk, Amaka Jobs and Simple SFA." },
    { company: "Acedboard", role: "Front-End Developer (Contract)", start: "2024", end: "2025", order: 2, description: "" },
    { company: "WC Digital Services", role: "WordPress Developer", start: "2023", end: "2025", order: 3, description: "" },
  ];
  for (const r of roles) {
    const found = await payload.find({ collection: "experience", where: { company: { equals: r.company } }, limit: 1 });
    if (found.docs[0]) await payload.update({ collection: "experience", id: found.docs[0].id, data: r, context: ctx() });
    else await payload.create({ collection: "experience", data: r, context: ctx() });
  }

  payload.logger.info("Pages and settings…");
  await payload.updateGlobal({
    slug: "settings",
    context: ctx(),
    data: {
      name: "Oluwafemi Onabule",
      shortName: "Femi",
      role: "Product & design engineer",
      email: "onabulefemi@gmail.com",
      location: "Lagos, Nigeria",
      timezone: "Africa/Lagos",
      resumeUrl: "https://drive.google.com/file/d/1uCPrM8g4gWjqp5kfQVWJUtFOqgCXOv_9/view?usp=sharing",
      available: true,
      availabilityText: "Open to select projects",
      // Add your real profiles in Site settings → Social.
      socials: [],
      footerLead: "Building something people",
      footerAccent: "should actually use?",
      seoDescription: "Oluwafemi Onabule is a product and design engineer in Lagos who designs products and builds them end to end — the brand, the interface and the code underneath.",
    },
  });

  await payload.updateGlobal({
    slug: "home",
    context: ctx(),
    data: {
      _status: "published",
      eyebrow: "Product & design engineer — Lagos, Nigeria",
      statement: "I design products and build them end to end — the brand, the interface and the code underneath.",
      proof: [
        { label: "Now building", title: "Maris", text: "Online shops for Nigerian businesses. Founder — brand, product and platform.", href: "/work/maris" },
        { label: "Day job", title: "NativeBrands Digital Agency", text: "Frontend engineer, shipping sites and platforms for clients across Africa and the UK." },
        { label: "Latest launch", title: "Toksmimi Foods", text: "A grocery store that took its first order from Google before handover.", href: "/work/toksmimi-foods" },
      ],
      workTitle: "Three projects, in depth.",
      workIntro: "One product I’m building, one store I shipped on my own, and one platform I engineered at NativeBrands.",
      featured: [marisId, toksId, harvestId],
      moreTitle: "Also shipped",
      more: moreIds,
      principlesTitle: "Four things I hold myself to.",
      principlesIntro: "They come from shipping for small businesses, where every confusing screen costs a sale.",
      principles: [
        { title: "Design the system, not the screen", text: "Brand, interface and data model are one decision. Maris’s horizon cut runs from the logo to the email footer." },
        { title: "Phone first, because that’s where business runs", text: "If it doesn’t work one-handed on a mid-range Android, it doesn’t ship." },
        { title: "Plain words beat clever ones", text: "“Paid”, not “transaction completed”. Interfaces should sound like a helpful shop assistant." },
        { title: "Ship, then watch real people use it", text: "I test on the live site and real phones, and fix what I see — not what I assumed." },
      ],
      aboutLead: "I sit where product, design and engineering meet — the person who can take a rough idea to a brand, a working product and the code behind it.",
      aboutText: "By day I build sites and platforms at NativeBrands Digital Agency in Lagos. Outside it, I’m building Maris, and I take on a few independent projects a year for brands in Africa and the UK.",
    },
  });

  await payload.updateGlobal({
    slug: "about",
    context: ctx(),
    data: {
      _status: "published",
      title: "Hi, I’m Femi. I design products and build them end to end.",
      intro:
        "I started as a WordPress developer, became a front-end engineer, and kept going in both directions — towards the brand and the interface on one side, and the API and the database on the other. Today I care about the whole product: what it’s called, how it looks, how it feels in a seller’s hand, and whether the data underneath is safe.\n\nOver the past 4+ years I’ve shipped WooCommerce rescues, multilingual Next.js platforms and cinematic marketing sites for agencies and businesses across Africa and the UK. Now I’m building Maris, my own product.",
      portrait: I.portrait,
      offTitle: "The rest of me.",
      offText: "Rap lyrics, a few too many mobile games, and church on Sunday morning.",
      photos: [
        { image: I.workspace, caption: "Where the work happens" },
        { image: I.studio, caption: "Writing rap lyrics" },
        { image: I.church, caption: "Sunday mornings" },
        { image: I.dog, caption: "Bully, on duty" },
      ],
      servicesTitle: "Where I’m useful.",
      services: [
        { title: "Product & brand design", text: "From a name and a logo to every screen and empty state — designed before a line of code." },
        { title: "Frontend engineering", text: "Typed, accessible React and Next.js that stays fast on a mid-range Android." },
        { title: "Commerce", text: "WooCommerce builds, rescues and custom themes; Paystack and Stripe checkouts that convert." },
        { title: "Platforms", text: "Multi-tenant Next.js + NestJS products with Postgres row-level security and background jobs." },
      ],
      toolkitTitle: "What I reach for.",
      toolkitIntro,
      toolkit: await toolkit(payload),
    },
  });

  await payload.updateGlobal({
    slug: "contact",
    context: ctx(),
    data: {
      title: "Let’s build something",
      titleAccent: "worth using.",
      lead: "Tell me what you’re building, your timeline and where you’re stuck. I read every message myself.",
      steps: [
        { title: "Say hello", text: "Share what you’re building, your timeline and where you’re stuck." },
        { title: "Quick call", text: "A short call to scope the work and see if we’re a good fit." },
        { title: "Proposal", text: "A clear plan, timeline and quote, so you know exactly what to expect." },
      ],
    },
  });

  payload.logger.info("Seed complete.");
  process.exit(0);
}

await seed();

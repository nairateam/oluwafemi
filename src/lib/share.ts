import type { Metadata } from "next";

/*
 * Link-preview tags for WhatsApp, LinkedIn, X, Slack and the rest. WhatsApp is stricter than
 * Facebook, so the card is a plain JPEG at a fixed address with no query string, and every
 * page names its own address in og:url. Apps cache previews per image address: when the card
 * changes, save it under a new file name so they fetch it again.
 */
const CARD = {
  url: "/share/oluwafemi-2026.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Oluwafemi Onabule, product and design engineer in Lagos, framed in a lime O beside the line: I design products and build them end to end.",
};

/** Open Graph and X tags for the page at `path` (e.g. "/about"). og:title follows the page title. */
export function share(path: string, siteName: string): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: { type: "website", locale: "en_GB", siteName, url: path, images: [CARD] },
    twitter: { card: "summary_large_image", images: [CARD] },
  };
}

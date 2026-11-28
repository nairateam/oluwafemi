"use client";

import type { ImageLoaderProps } from "next/image";

/*
 * next/image loader, used when Cloudinary is configured (next.config.ts → images.loaderFile).
 *
 * Cloudinary uploads are resized and converted on Cloudinary's CDN instead of going
 * through this server: "w_" picks the width next/image asks for, "c_limit" never
 * upscales, and "f_auto"/"q_auto" serve AVIF or WebP at a quality tuned per image.
 * Cloudinary caches every variant at the edge.
 *
 * Anything else (files in /public) is served as it is.
 */
const UPLOAD_PATH = "/image/upload/";

export default function imageLoader({ src, width, quality }: ImageLoaderProps) {
  if (!src.startsWith("https://res.cloudinary.com/")) return src;
  const index = src.indexOf(UPLOAD_PATH);
  if (index === -1) return src;
  const transforms = ["f_auto", "c_limit", `w_${width}`, `q_${quality ?? "auto"}`].join(",");
  const at = index + UPLOAD_PATH.length;
  return `${src.slice(0, at)}${transforms}/${src.slice(at)}`;
}

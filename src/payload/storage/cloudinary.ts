import type { Adapter } from "@payloadcms/plugin-cloud-storage/types";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import path from "node:path";

/*
 * Cloudinary storage for Payload uploads, built on the official
 * @payloadcms/plugin-cloud-storage (there is no first-party Cloudinary adapter).
 *
 * Each file becomes the image `<folder>/<prefix>/<name>_<ext>` and is served straight
 * from Cloudinary's CDN. The extension is part of the id so that cover.png and
 * cover.jpg can't overwrite each other.
 */

export type CloudinaryConfig = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  // Top-level Cloudinary folder for this site, e.g. "portfolio".
  folder: string;
};

/** Reads CLOUDINARY_* from the environment; null when Cloudinary isn't configured. */
export function cloudinaryConfigFromEnv(): CloudinaryConfig | null {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_FOLDER } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) return null;
  return {
    cloudName: CLOUDINARY_CLOUD_NAME,
    apiKey: CLOUDINARY_API_KEY,
    apiSecret: CLOUDINARY_API_SECRET,
    folder: CLOUDINARY_FOLDER || "portfolio",
  };
}

const extensionOf = (filename: string) => path.extname(filename).slice(1).toLowerCase();

// Cloudinary keeps videos apart from images; the extension says which a file is.
const VIDEO_EXTENSIONS = new Set(["mp4", "webm", "mov"]);
const resourceTypeFor = (filename: string) => (VIDEO_EXTENSIONS.has(extensionOf(filename)) ? "video" : "image");

// "<folder>/<prefix>/<name>_<ext>"
function publicIdFor(folder: string, prefix: string | undefined, filename: string) {
  const ext = extensionOf(filename);
  const base = path.basename(filename, path.extname(filename));
  const name = ext ? `${base}_${ext}` : base;
  return [folder, prefix, name].filter(Boolean).join("/");
}

/** A Cloudinary client for one site: upload, delete and URL helpers sharing the same ids. */
export function cloudinaryClient(config: CloudinaryConfig) {
  cloudinary.config({
    cloud_name: config.cloudName,
    api_key: config.apiKey,
    api_secret: config.apiSecret,
    secure: true,
  });
  const idFor = (prefix: string | undefined, filename: string) => publicIdFor(config.folder, prefix, filename);

  return {
    url: (prefix: string | undefined, filename: string) =>
      cloudinary.url(idFor(prefix, filename), {
        resource_type: resourceTypeFor(filename),
        type: "upload",
        format: extensionOf(filename) || undefined,
        secure: true,
      }),

    upload: (prefix: string | undefined, filename: string, buffer: Buffer) =>
      new Promise<UploadApiResponse>((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            public_id: idFor(prefix, filename),
            resource_type: resourceTypeFor(filename),
            type: "upload",
            overwrite: true,
            // Replacing a file must also refresh the CDN copies (and resized versions) of the old one.
            invalidate: true,
            unique_filename: false,
            use_filename: false,
          },
          (error, result) => (error || !result ? reject(error ?? new Error("Cloudinary upload failed")) : resolve(result)),
        );
        stream.end(buffer);
      }),

    destroy: (prefix: string | undefined, filename: string) =>
      cloudinary.uploader.destroy(idFor(prefix, filename), {
        resource_type: resourceTypeFor(filename),
        type: "upload",
        invalidate: true,
      }),
  };
}

export function cloudinaryAdapter(config: CloudinaryConfig): Adapter {
  const client = cloudinaryClient(config);

  return ({ prefix: collectionPrefix }) => ({
    name: "cloudinary",

    handleUpload: async ({ file, data }) => {
      await client.upload(data?.prefix || collectionPrefix, file.filename, file.buffer);
      // Return nothing: returned metadata makes the plugin flag the request context to skip
      // cloud storage, and the seed shares one context across saves, so every later upload
      // would then be skipped.
    },

    handleDelete: async ({ doc, filename }) => {
      await client.destroy(doc.prefix || collectionPrefix, filename);
    },

    generateURL: ({ filename, prefix }) => client.url(prefix || collectionPrefix, filename),

    // Files requested through Payload (/api/media/file/...), after its access check: proxied
    // from Cloudinary. The site itself links straight to the CDN URL instead.
    staticHandler: async (_req, { params }) => {
      const response = await fetch(client.url(params.prefix || collectionPrefix, params.filename));
      if (!response.ok || !response.body) return new Response("Not found", { status: 404 });
      return new Response(response.body, {
        status: 200,
        headers: {
          "Content-Type": response.headers.get("Content-Type") ?? "application/octet-stream",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    },
  });
}

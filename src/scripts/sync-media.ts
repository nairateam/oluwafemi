/*
 * Uploads every file in the Media library to Cloudinary, under the same ids the Cloudinary
 * adapter uses, from the local ./media folder or, failing that, the seed images. Run it once
 * after adding the CLOUDINARY_* keys to a database whose files were uploaded locally, or to
 * restore files on Cloudinary from the originals: `pnpm media:sync`. Safe to re-run.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPayload } from "payload";
import config from "../payload.config";
import { cloudinaryClient, cloudinaryConfigFromEnv } from "../payload/storage/cloudinary";

const here = path.dirname(fileURLToPath(import.meta.url));
const sources = [path.resolve(here, "../../media"), path.resolve(here, "../seed/images")];
const readFirst = async (filename: string) => {
  for (const dir of sources) {
    const buffer = await readFile(path.join(dir, filename)).catch(() => null);
    if (buffer) return buffer;
  }
  return null;
};

async function sync() {
  const settings = cloudinaryConfigFromEnv();
  if (!settings) throw new Error("Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET first.");
  const client = cloudinaryClient(settings);
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "media", limit: 0, depth: 0, pagination: false });

  let uploaded = 0;
  const missing: string[] = [];
  for (const doc of docs) {
    if (!doc.filename) continue;
    const buffer = await readFirst(doc.filename);
    if (!buffer) {
      missing.push(doc.filename);
      continue;
    }
    await client.upload(doc.prefix || "media", doc.filename, buffer);
    uploaded += 1;
    payload.logger.info(`↑ ${doc.filename}`);
  }

  payload.logger.info(`Uploaded ${uploaded} of ${docs.length} files to Cloudinary (folder "${settings.folder}").`);
  if (missing.length) payload.logger.warn(`Not found in ./media or the seed images; re-upload these in the admin: ${missing.join(", ")}`);
  process.exit(0);
}

await sync();

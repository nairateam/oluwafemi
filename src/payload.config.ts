import { postgresAdapter } from "@payloadcms/db-postgres";
import { cloudStoragePlugin } from "@payloadcms/plugin-cloud-storage";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import sharp from "sharp";
import { Enquiries, Experience, Media, Projects, Users } from "./payload/collections";
import { AboutPage, ContactPage, HomePage, SiteSettings } from "./payload/globals";
import { cloudinaryAdapter, cloudinaryConfigFromEnv } from "./payload/storage/cloudinary";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Media goes to Cloudinary when CLOUDINARY_* are set; otherwise it falls back to ./media on disk.
const cloudinaryConfig = cloudinaryConfigFromEnv();

function databaseUrl() {
  const url = process.env.DATABASE_URL?.trim() ?? "";
  if (url && !/^postgres(ql)?:\/\//i.test(url)) {
    throw new Error("DATABASE_URL must be a PostgreSQL connection string (postgres:// or postgresql://).");
  }
  return url;
}

// Payload pushes schema changes straight to a local database in development. A hosted
// database changes through migrations only (`pnpm payload migrate`).
function isLocalDatabase(url: string) {
  try {
    const { hostname } = new URL(url);
    return ["localhost", "127.0.0.1", "::1", "[::1]"].includes(hostname);
  } catch {
    return false;
  }
}

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || "",
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: " · Femi’s CMS" },
    components: {
      graphics: {
        Logo: "/payload/admin/brand#AdminLogo",
        Icon: "/payload/admin/brand#AdminIcon",
      },
      beforeDashboard: ["/payload/admin/dashboard#Dashboard"],
    },
  },
  // Menu order follows this list within each group (Work, Inbox, Pages, Library, Settings).
  collections: [Projects, Experience, Enquiries, Media, Users],
  globals: [HomePage, AboutPage, ContactPage, SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  db: postgresAdapter({
    pool: {
      connectionString: databaseUrl(),
      max: Number(process.env.DATABASE_POOL_MAX) || undefined,
    },
    migrationDir: path.resolve(dirname, "migrations"),
    push: isLocalDatabase(databaseUrl()),
  }),
  sharp,
  plugins: [
    cloudStoragePlugin({
      enabled: Boolean(cloudinaryConfig),
      // Same schema with or without Cloudinary keys.
      alwaysInsertFields: true,
      collections: {
        media: {
          adapter: cloudinaryConfig ? cloudinaryAdapter(cloudinaryConfig) : null,
          prefix: "media",
          disableLocalStorage: true,
          // Media is public, so serve it straight from Cloudinary's CDN.
          disablePayloadAccessControl: true,
        },
      },
    }),
  ],
});

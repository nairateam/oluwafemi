import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages are cached and only re-rendered when content changes in the CMS
  // (see src/lib/cms.ts and src/payload/hooks/revalidate.ts).
  cacheComponents: true,
  partialPrefetching: true,
  // With Cloudinary, uploads are resized on its CDN (src/lib/image-loader.ts) and this server
  // does no image work. Without it, local uploads go through Next's built-in optimiser.
  images: process.env.CLOUDINARY_CLOUD_NAME ? { loader: "custom", loaderFile: "./src/lib/image-loader.ts" } : undefined,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });

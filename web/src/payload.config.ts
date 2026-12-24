import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import sharp from "sharp";

import { Users } from "./payload/collections/Users";
import { Media } from "./payload/collections/Media";
import { DiaryEntries } from "./payload/collections/DiaryEntries";
import { PastoralVisits } from "./payload/collections/PastoralVisits";
import { GalleryImages } from "./payload/collections/GalleryImages";
import { BiographySections } from "./payload/collections/BiographySections";
import { FeaturedVideos } from "./payload/collections/FeaturedVideos";
import { AppointmentSlots } from "./payload/collections/AppointmentSlots";
import { AppointmentBookings } from "./payload/collections/AppointmentBookings";
import { NewsletterEditions } from "./payload/collections/NewsletterEditions";
import { Homepage } from "./payload/globals/Homepage";
import { Programme } from "./payload/globals/Programme";
import { CONTENT_DB_FILE, MEDIA_DIR, SECRET_FILE } from "./storage-paths";

const dirname = path.dirname(fileURLToPath(import.meta.url));

const payloadSecret = (() => {
  const value = process.env.PAYLOAD_SECRET;
  if (value) return value;
  if (fs.existsSync(SECRET_FILE)) {
    return fs.readFileSync(SECRET_FILE, "utf8").trim();
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "PAYLOAD_SECRET is not set and prepare-content has not made a secret file",
    );
  }
  return "dev-secret-change-me";
})();

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: " · CADO ICT Admin",
    },
  },
  editor: lexicalEditor(),
  collections: [
    Users,
    // Without a Blob token, uploads are kept beside the content file so they
    // survive rebuilds.
    {
      ...Media,
      upload: { mimeTypes: ["image/*"], staticDir: MEDIA_DIR },
    },
    DiaryEntries,
    PastoralVisits,
    GalleryImages,
    BiographySections,
    FeaturedVideos,
    AppointmentSlots,
    AppointmentBookings,
    NewsletterEditions,
  ],
  globals: [Homepage, Programme],
  secret: payloadSecret,
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
    autoGenerate: process.env.CONTENT_SETUP !== "true",
  },
  // Content lives in a file on the hosting account, outside the build folder,
  // so there is no external database quota. `npm run prepare-content` creates
  // it on the first build and leaves it alone afterwards.
  db: sqliteAdapter({
    // The override lets prepare-content build the file under a draft name.
    client: {
      url: `file:${process.env.CONTENT_DB_DRAFT ?? CONTENT_DB_FILE}`,
    },
    busyTimeout: 10000,
  }),
  plugins: [
    vercelBlobStorage({
      // Local dev without a Blob token falls back to the default static
      // upload behaviour. In production the token MUST be set or uploads
      // will be written to the ephemeral serverless filesystem and lost
      // on the next deploy.
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: {
        [Media.slug]: {
          // Browser uploads directly to Vercel Blob instead of routing
          // through /api/media. Required because Vercel serverless
          // functions cap request bodies at 4.5 MB and Sharp resizing
          // amplifies that further.
          clientUploads: true,
        },
      },
      token: process.env.BLOB_READ_WRITE_TOKEN ?? "",
    }),
  ],
  sharp,
});

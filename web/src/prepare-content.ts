/**
 * Creates the content database on the first build and loads the pastoral
 * programme into it. If the file already exists it is left untouched, so
 * rebuilding never overwrites what the office has entered.
 *
 * Run through `npm run prepare-content`, which sets the variables it needs.
 * A later change to the collections needs a proper migration.
 */
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import { getPayload } from "payload";
import { PROGRAMME_ENTRIES } from "./data/pastoral-programme";
import { CONTENT_DB_FILE, MEDIA_DIR, SECRET_FILE } from "./storage-paths";

async function main() {
  fs.mkdirSync(MEDIA_DIR, { recursive: true });

  if (!process.env.PAYLOAD_SECRET && !fs.existsSync(SECRET_FILE)) {
    fs.writeFileSync(SECRET_FILE, randomBytes(32).toString("hex"), {
      mode: 0o600,
    });
  }

  if (fs.existsSync(CONTENT_DB_FILE)) {
    console.log("[content] existing content file kept as it is");
    return;
  }

  // Built under a temporary name so an interrupted build cannot leave a
  // half-made file behind that later builds would trust.
  const draft = `${CONTENT_DB_FILE}.new`;
  fs.rmSync(draft, { force: true });
  process.env.CONTENT_DB_DRAFT = draft;

  // Imported only now, because the config reads the draft name when it loads.
  const { default: configPromise } = await import("./payload.config");
  const config = await configPromise;
  const payload = await getPayload({ config });

  await payload.updateGlobal({
    slug: "programme",
    data: {
      upcoming: PROGRAMME_ENTRIES.map((entry) => ({
        date: entry.start,
        title: entry.title,
        location: entry.location ?? "",
        notes: entry.description ?? "",
      })),
    },
  });

  const saved = await payload.findGlobal({ slug: "programme", depth: 0 });
  if (saved.upcoming?.length !== PROGRAMME_ENTRIES.length) {
    throw new Error("[content] programme was not saved completely");
  }

  fs.renameSync(draft, CONTENT_DB_FILE);
  console.log(`[content] created with ${saved.upcoming.length} programme entries`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

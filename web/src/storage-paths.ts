import os from "node:os";
import path from "node:path";

// Hostinger gives the build and the running site different home folders, but
// both run somewhere inside /domains/<site>/, so that folder is the anchor.
const siteFolder =
  process.cwd().match(/^.*?\/domains\/[^/]+/)?.[0] ?? os.homedir();

// Outside the project folder on purpose: each deploy replaces that folder.
export const CONTENT_DIR =
  process.env.CONTENT_DIR ?? path.join(siteFolder, "archbishop-content");

export const CONTENT_DB_FILE = path.join(CONTENT_DIR, "content.db");

export const MEDIA_DIR = path.join(CONTENT_DIR, "media");

// Signs staff sessions when PAYLOAD_SECRET is not set. Made on the server by
// prepare-content, so nobody has to handle it.
export const SECRET_FILE = path.join(CONTENT_DIR, "payload-secret");

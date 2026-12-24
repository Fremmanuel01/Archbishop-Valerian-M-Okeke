import os from "node:os";
import path from "node:path";

// Outside the project folder on purpose: each deploy replaces that folder.
export const CONTENT_DIR =
  process.env.CONTENT_DIR ?? path.join(os.homedir(), "archbishop-content");

export const CONTENT_DB_FILE = path.join(CONTENT_DIR, "content.db");

export const MEDIA_DIR = path.join(CONTENT_DIR, "media");

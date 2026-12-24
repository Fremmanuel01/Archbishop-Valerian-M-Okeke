import fs from "node:fs";
import { SECRET_FILE } from "./storage-paths";

/** The secret that signs staff sessions and newsletter links: PAYLOAD_SECRET
 *  when set, otherwise the file prepare-content makes on the server. */
export function readSiteSecret(): string | null {
  const value = process.env.PAYLOAD_SECRET;
  if (value) return value;
  if (fs.existsSync(SECRET_FILE)) {
    return fs.readFileSync(SECRET_FILE, "utf8").trim() || null;
  }
  return null;
}

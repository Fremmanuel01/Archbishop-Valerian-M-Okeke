import { CHRISTMAS_2026 } from "@/data/christmas-2026";

const API = "https://peachpuff-tiger-996145.hostingersite.com/api";

export type PastoralLetter = {
  id: number;
  title: string;
  description: string | null;
  pdf_url: string | null;
  thumbnail_url: string | null;
  cover_photo_url: string | null;
  date: string | null;
  key_quote: string | null;
};

export type Homily = PastoralLetter & {
  occasion: string | null;
};

export type Writing = {
  id: number;
  title: string;
  body: string | null;
  category: string | null;
  occasion: string | null;
  date: string | null;
  cover_photo_url: string | null;
  pdf_url: string | null;
};

type Envelope<T> = { success: boolean; data: T };

async function get<T>(path: string): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`${API}${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`CMS ${path} → ${res.status}`);
    }
    const json = (await res.json()) as Envelope<T>;
    return json.data;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function safeList<T>(path: string): Promise<T[]> {
  try {
    return await get<T[]>(path);
  } catch (error) {
    console.error(`[cms] ${path} failed:`, error);
    return [];
  }
}

// Old WordPress URLs that still linger in a couple of CMS records but no
// longer serve a usable file (the apex domain now points at Vercel and the
// title↔PDF pairing was wrong anyway). Treat them as missing so the
// "Download PDF" affordance doesn't render a broken link.
function scrubStalePdf<T extends { pdf_url: string | null }>(letter: T): T {
  if (letter.pdf_url && /archbishopvalokeke\.org\/wp-content\//i.test(letter.pdf_url)) {
    return { ...letter, pdf_url: null };
  }
  return letter;
}

export const getPastoralLetters = async () =>
  (await safeList<PastoralLetter>("/pastoral-letters")).map(scrubStalePdf);
export const getPastoralLetter = async (id: number | string) =>
  scrubStalePdf(await get<PastoralLetter>(`/pastoral-letters/${id}`));

export const getHomilies = () => safeList<Homily>("/homilies");
export const getHomily = (id: number | string) =>
  get<Homily>(`/homilies/${id}`);

export const getWritings = async (): Promise<Writing[]> => {
  const all = await safeList<Writing>("/writings");
  // Until the Office publishes its own 2026 Christmas message, carry the
  // final text with the site so the homepage and the Messages list agree.
  return all.some((w) => w.occasion === CHRISTMAS_2026.occasion)
    ? all
    : [CHRISTMAS_2026, ...all];
};
export const getWriting = async (id: number | string): Promise<Writing> =>
  Number(id) === CHRISTMAS_2026.id
    ? CHRISTMAS_2026
    : get<Writing>(`/writings/${id}`);

export async function getMessages(): Promise<Writing[]> {
  const all = await getWritings();
  return all.filter((w) => w.category === "Message");
}

export async function getAddressesAndInterviews(): Promise<Writing[]> {
  const all = await getWritings();
  return all.filter((w) => w.category !== "Message");
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

export function yearOf(isoDate: string | null): number | null {
  if (!isoDate) return null;
  const y = Number(isoDate.slice(0, 4));
  return Number.isFinite(y) ? y : null;
}

export function formatLongDate(isoDate: string | null): string {
  if (!isoDate) return "";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

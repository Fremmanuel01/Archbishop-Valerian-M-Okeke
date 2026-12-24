// Recent events for the homepage, read from the Archbishop's Facebook page.
//
// Only a few posts are shown, and only ones with real photographs and enough
// words to make sense as an event. If Facebook cannot be read, the list is
// empty and the homepage simply leaves the section out.

const GRAPH_API = "https://graph.facebook.com/v22.0";
const REFRESH_SECONDS = 1800;
const MAX_EVENTS = 3;
const LEAD_PICTURES = 3;
const MIN_WORDS = 6;

export type RecentEvent = {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  url: string;
  images: string[];
};

type GraphMedia = { media?: { image?: { src?: string } } };

export type GraphPost = {
  id: string;
  message?: string;
  created_time: string;
  permalink_url?: string;
  attachments?: {
    data?: Array<
      GraphMedia & {
        media_type?: string;
        subattachments?: { data?: GraphMedia[] };
      }
    >;
  };
};

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max / 2)).replace(/[\s,;:.]+$/, "")}…`;
}

function tidy(text: string): string {
  return text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/#[\p{L}\p{N}_]+/gu, "")
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function picturesOf(post: GraphPost): string[] {
  const first = post.attachments?.data?.[0];
  if (!first || !["photo", "album"].includes(first.media_type ?? "")) return [];
  const album = (first.subattachments?.data ?? [])
    .map((s) => s.media?.image?.src)
    .filter((src): src is string => Boolean(src));
  const single = first.media?.image?.src;
  return album.length > 0 ? album : single ? [single] : [];
}

/** Turn raw posts into the few events worth showing, newest first. */
export function selectEvents(posts: GraphPost[]): RecentEvent[] {
  const events: RecentEvent[] = [];
  const sorted = [...posts].sort(
    (a, b) => Date.parse(b.created_time) - Date.parse(a.created_time),
  );
  for (const post of sorted) {
    const images = picturesOf(post);
    const text = tidy(post.message ?? "");
    if (images.length === 0 || text.split(/\s+/).length < MIN_WORDS) continue;

    const [firstLine, ...otherLines] = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    const sentence = firstLine.match(/^.{12,}?[.!?](?=\s)/)?.[0] ?? firstLine;
    const rest = [firstLine.slice(sentence.length), ...otherLines].join(" ").trim();

    events.push({
      id: post.id,
      title: clip(sentence.replace(/[.:]$/, ""), 95),
      excerpt: clip(rest, 190),
      date: post.created_time,
      url: post.permalink_url ?? `https://www.facebook.com/${post.id}`,
      images: images.slice(0, events.length === 0 ? LEAD_PICTURES : 1),
    });
    if (events.length === MAX_EVENTS) break;
  }
  return events;
}

export async function getRecentEvents(): Promise<RecentEvent[]> {
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  if (!pageId || !token) return [];

  const fields =
    "id,message,created_time,permalink_url,attachments{media_type,media{image},subattachments{media{image}}}";
  try {
    const res = await fetch(
      `${GRAPH_API}/${pageId}/posts?limit=25&fields=${encodeURIComponent(fields)}`,
      {
        // In a header, not the address, so the key never reaches a log.
        headers: { Authorization: `Bearer ${token}` },
        next: { revalidate: REFRESH_SECONDS },
        signal: AbortSignal.timeout(6000),
      },
    );
    if (!res.ok) {
      console.warn(`[recent-events] Facebook answered ${res.status}`);
      return [];
    }
    const json = (await res.json()) as { data?: GraphPost[] };
    return selectEvents(json.data ?? []);
  } catch (error) {
    console.warn("[recent-events] Facebook could not be read:", (error as Error).name);
    return [];
  }
}

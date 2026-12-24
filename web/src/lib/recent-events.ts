// Recent events, read from the Archbishop's Facebook page: cards for the
// homepage and a full page for each event.
//
// Only posts with real photographs and enough words to make sense as an event
// are used. If Facebook cannot be read, the list is empty and the homepage
// simply leaves the section out.

import { cache } from "react";
import articles from "../data/event-articles.json";
import { slugify } from "./cms";
import { findOccasion } from "./occasion";

const GRAPH_API = "https://graph.facebook.com/v22.0";
const REFRESH_SECONDS = 1800;
const MIN_WORDS = 6;
const LONG_PARAGRAPH = 480;
const SHORT_PARAGRAPH = 220;

export type RecentEvent = {
  id: string;
  title: string;
  /** A short introduction written for the article, or "". */
  lead: string;
  excerpt: string;
  /** The words of the post, a paragraph at a time, without repeating the title. */
  paragraphs: string[];
  /** When the post was published. */
  date: string;
  /** The page for this event on this site. */
  href: string;
  /** The original post on Facebook. */
  url: string;
  images: string[];
};

type GraphMedia = { media_type?: string; media?: { image?: { src?: string } } };

export type GraphPost = {
  id: string;
  message?: string;
  created_time: string;
  permalink_url?: string;
  attachments?: {
    data?: Array<GraphMedia & { subattachments?: { data?: GraphMedia[] } }>;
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

// "St. Mary's" is not the end of a sentence.
const NOT_ABBREVIATED = "(?<!\\b(?:Sts?|SS|Rev|Revd|Fr|Msgr|Dr|Mt|Sr|Bro|Mr|Mrs|Prof|Hon|Engr|No)\\.)";
const FIRST_SENTENCE = new RegExp(`^.{12,}?[.!?]${NOT_ABBREVIATED}(?=\\s)`);
const SENTENCE_BREAK = new RegExp(`(?<=[a-z\\d)’”"][.!?])${NOT_ABBREVIATED}\\s+(?=[A-Z“"])`);

/** Break a very long paragraph after a sentence, so it reads easily. No words change. */
function breakUp(paragraph: string): string[] {
  if (paragraph.length <= LONG_PARAGRAPH) return [paragraph];
  const out: string[] = [];
  let current = "";
  for (const sentence of paragraph.split(SENTENCE_BREAK)) {
    current = current ? `${current} ${sentence}` : sentence;
    if (current.length >= SHORT_PARAGRAPH) {
      out.push(current);
      current = "";
    }
  }
  if (current && out.length && current.length < SHORT_PARAGRAPH / 2) {
    out[out.length - 1] += ` ${current}`;
  } else if (current) {
    out.push(current);
  }
  return out;
}

function picturesOf(post: GraphPost): string[] {
  const first = post.attachments?.data?.[0];
  if (!first || !["photo", "album"].includes(first.media_type ?? "")) return [];
  const album = (first.subattachments?.data ?? [])
    .filter((s) => s.media_type !== "video")
    .map((s) => s.media?.image?.src)
    .filter((src): src is string => Boolean(src));
  const single = first.media?.image?.src;
  return album.length > 0 ? album : single ? [single] : [];
}

/** Turn one post into an event, or null if it has no photographs or too few words. */
export function toEvent(post: GraphPost): RecentEvent | null {
  const images = picturesOf(post);
  const text = tidy(post.message ?? "");
  if (images.length === 0 || text.split(/\s+/).length < MIN_WORDS) return null;

  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const number = post.id.split("_").pop() ?? post.id;
  const article = (articles as Record<string, { title: string; lead: string } | undefined>)[number];

  // The heading is the occasion: as written in the nightly check, or else as
  // named in the post. Failing both, it is the post's opening sentence, which is
  // then left out of the text (unless it had to be shortened).
  const occasion = article?.title ?? findOccasion(text);
  const sentence = lines[0].match(FIRST_SENTENCE)?.[0] ?? lines[0];
  const opening = sentence.replace(/[.:]$/, "");
  const title = occasion ?? clip(opening, 95);
  const rest = [lines[0].slice(sentence.length).trim(), ...lines.slice(1)].filter(Boolean);
  const body = title === opening ? rest : lines;
  const words = slugify(title).replace(/-+/g, "-").replace(/-$/, "");

  return {
    id: post.id,
    title,
    lead: article?.lead ?? "",
    excerpt: clip(article?.lead || body.join(" "), 190),
    paragraphs: body.flatMap(breakUp),
    date: post.created_time,
    href: `/events/${number}-${words}`,
    url: post.permalink_url ?? `https://www.facebook.com/${post.id}`,
    images,
  };
}

/** Turn raw posts into the events worth showing, newest first. */
export function selectEvents(posts: GraphPost[]): RecentEvent[] {
  return [...posts]
    .sort((a, b) => Date.parse(b.created_time) - Date.parse(a.created_time))
    .map(toEvent)
    .filter((event): event is RecentEvent => event !== null);
}

/** The post number at the start of an event address, or null. */
export function eventNumber(slug: string): string | null {
  return slug.match(/^(\d{5,25})(?:-|$)/)?.[1] ?? null;
}

const pictureFields = "media_type,media{image}";
const postFields = "id,message,created_time,permalink_url";

type Answer<T> = { data: T } | { missing: boolean };

async function askFacebook<T>(path: string): Promise<Answer<T>> {
  const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  if (!token) return { missing: false };
  try {
    const res = await fetch(`${GRAPH_API}/${path}`, {
      // In a header, not the address, so the key never reaches a log.
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: REFRESH_SECONDS },
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return { data: (await res.json()) as T };
    const body = (await res.json().catch(() => null)) as { error?: { code?: number } } | null;
    const code = body?.error?.code;
    console.warn(`[recent-events] Facebook answered ${res.status} (code ${code ?? "none"})`);
    // Code 100 is Facebook's "no such post"; anything else is a fault on our side.
    return { missing: code === 100 };
  } catch (error) {
    console.warn("[recent-events] Facebook could not be read:", (error as Error).name);
    return { missing: false };
  }
}

export const getRecentEvents = cache(async (): Promise<RecentEvent[]> => {
  const pageId = process.env.FACEBOOK_PAGE_ID;
  if (!pageId) return [];
  const fields = `${postFields},attachments{${pictureFields},subattachments{${pictureFields}}}`;
  const answer = await askFacebook<{ data?: GraphPost[] }>(
    `${pageId}/posts?limit=25&fields=${encodeURIComponent(fields)}`,
  );
  return "data" in answer ? selectEvents(answer.data.data ?? []) : [];
});

/** One event with all its photographs, or null if there is no such event.
 *  Throws when Facebook cannot be read, so a good address is not called missing. */
export const getEvent = cache(async (number: string): Promise<RecentEvent | null> => {
  const pageId = process.env.FACEBOOK_PAGE_ID;
  if (!pageId) return null;
  const listed = (await getRecentEvents()).find((e) => e.id.split("_").pop() === number);
  const fields = `${postFields},from,attachments{${pictureFields},subattachments.limit(100){${pictureFields}}}`;
  const answer = await askFacebook<GraphPost & { from?: { id?: string } }>(
    `${listed?.id ?? `${pageId}_${number}`}?fields=${encodeURIComponent(fields)}`,
  );
  if ("data" in answer) {
    // Visitors can post on the Page too: only the Archbishop's own posts count.
    const own = listed || answer.data.from?.id === pageId;
    return (own ? toEvent(answer.data) : null) ?? listed ?? null;
  }
  if (listed) return listed;
  if (answer.missing) return null;
  throw new Error("This event could not be read just now.");
});

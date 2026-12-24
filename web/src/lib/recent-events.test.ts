import { describe, expect, it } from "vitest";
import { selectEvents, type GraphPost } from "./recent-events";
import { CHRISTMAS_2026, isChristmasSeason } from "../data/christmas-2026";

function post(id: string, day: number, message: string, pictures = 1): GraphPost {
  const pics = Array.from({ length: pictures }, (_, i) => ({
    media: { image: { src: `https://x.fbcdn.net/${id}-${i}.jpg` } },
  }));
  return {
    id,
    message,
    created_time: `2026-12-${String(day).padStart(2, "0")}T10:00:00+0000`,
    attachments: pictures
      ? {
          data: [
            {
              media_type: pictures > 1 ? "album" : "photo",
              ...pics[0],
              subattachments: pictures > 1 ? { data: pics } : undefined,
            },
          ],
        }
      : undefined,
  };
}

const WORDS = "Test visit to a sample parish today. More words follow here.";

describe("selectEvents", () => {
  it("keeps the newest three, with up to three pictures only on the first", () => {
    const out = selectEvents([
      post("a", 1, WORDS, 8),
      post("b", 9, WORDS, 8),
      post("c", 5, WORDS, 8),
      post("d", 7, WORDS),
    ]);
    expect(out.map((e) => e.id)).toEqual(["b", "d", "c"]);
    expect(out.map((e) => e.images.length)).toEqual([3, 1, 1]);
  });

  it("skips posts without photographs, videos, and very short posts", () => {
    const video = post("v", 9, WORDS);
    video.attachments!.data![0].media_type = "video";
    expect(selectEvents([post("n", 9, WORDS, 0), video, post("s", 9, "Good morning")])).toEqual([]);
  });

  it("splits the title from the text and drops hashtags, links and emoji", () => {
    const [e] = selectEvents([
      post("a", 1, "🎄 Test visit to a sample parish today. More words follow. #Onitsha https://x.y/z"),
    ]);
    expect(e.title).toBe("Test visit to a sample parish today");
    expect(e.excerpt).toBe("More words follow.");
  });
});

describe("Christmas 2026", () => {
  it("leaves the homepage after 10 January 2027, Nigerian time", () => {
    expect(isChristmasSeason(new Date("2027-01-10T22:59:00Z"))).toBe(true);
    expect(isChristmasSeason(new Date("2027-01-10T23:00:00Z"))).toBe(false);
  });

  it("has the whole message", () => {
    expect(CHRISTMAS_2026.body.startsWith("**[Watch")).toBe(true);
    expect(CHRISTMAS_2026.body.trim().endsWith("Happy Christmas!")).toBe(true);
  });
});

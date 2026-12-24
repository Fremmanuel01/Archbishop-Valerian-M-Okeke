import { describe, expect, it } from "vitest";
import { eventNumber, selectEvents, type GraphPost } from "./recent-events";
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
  it("puts the newest first and keeps every photograph", () => {
    const out = selectEvents([
      post("a", 1, WORDS, 8),
      post("b", 9, WORDS, 8),
      post("c", 5, WORDS, 8),
      post("d", 7, WORDS),
    ]);
    expect(out.map((e) => e.id)).toEqual(["b", "d", "c", "a"]);
    expect(out.map((e) => e.images.length)).toEqual([8, 1, 8, 8]);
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
    expect(e.paragraphs).toEqual(["More words follow."]);
  });

  it("keeps the full words when the title had to be shortened", () => {
    const long = `${"Sample words for a long opening line ".repeat(5).trim()}. Then more.`;
    const [e] = selectEvents([post("a", 1, `${long}\n\nA second paragraph.`)]);
    expect(e.title.endsWith("…")).toBe(true);
    expect(e.paragraphs).toEqual([long, "A second paragraph."]);
  });

  it("breaks a very long paragraph after sentences without changing a word", () => {
    const body = "This sample sentence stands in for the words of a post. ".repeat(14).trim();
    const [e] = selectEvents([post("a", 1, `Test visit to a sample parish today. ${body}`)]);
    expect(e.paragraphs.length).toBeGreaterThan(1);
    expect(e.paragraphs.join(" ")).toBe(body);
    expect(e.paragraphs.every((p) => p.endsWith("."))).toBe(true);
  });

  it("heads the article with the occasion and keeps every word of the post", () => {
    const text = "We thank God. Today was our pastoral visit to St Mary's Parish, Onitsha. God bless you.";
    const [found] = selectEvents([post("185_123456789012345", 1, text)]);
    expect(found.title).toBe("Pastoral Visit to St Mary's Parish, Onitsha");
    expect(found.paragraphs).toEqual([text]);

    // A heading written in the nightly check wins over the one found by rule.
    const [written] = selectEvents([post("185_1738074504345280", 1, text)]);
    expect(written.title).toContain("Holy Rosary Specialist Hospital");
    expect(written.lead).not.toBe("");
    expect(written.paragraphs).toEqual([text]);
  });

  it("does not end a sentence at an abbreviation such as St.", () => {
    const text = "Good people met at St. Peter's today for a sample gathering. More words follow.";
    const [e] = selectEvents([post("a", 1, text)]);
    expect(e.title).toBe("Good people met at St. Peter's today for a sample gathering");
    expect(e.paragraphs).toEqual(["More words follow."]);

    const long = "Many people came to see the new church of St. Peter in the sample town. ".repeat(12).trim();
    const [l] = selectEvents([post("a", 1, `Sample opening words for a test post. ${long}`)]);
    expect(l.paragraphs.join(" ")).toBe(long);
    expect(l.paragraphs.some((p) => p.endsWith("St."))).toBe(false);
  });

  it("gives each event an address that leads back to its post", () => {
    const [e] = selectEvents([post("185_123456789012345", 1, WORDS)]);
    expect(e.href).toBe("/events/123456789012345-test-visit-to-a-sample-parish-today");
    expect(eventNumber(e.href.slice("/events/".length))).toBe("123456789012345");
    expect(eventNumber("me")).toBeNull();
    expect(eventNumber("123456/me")).toBeNull();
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

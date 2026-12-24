import { describe, expect, it } from "vitest";
import articles from "../data/event-articles.json";
import { findOccasion } from "./occasion";

describe("findOccasion", () => {
  it.each([
    [
      "It was joy today during our pastoral visit to St. Mary's Parish, Onitsha. We thank God.",
      "Pastoral Visit to St. Mary's Parish, Onitsha",
    ],
    [
      "The Pastoral Visitation to Holy Trinity Parish, Odume-Obosi was a day of grace.",
      "Pastoral Visit to Holy Trinity Parish, Odume-Obosi",
    ],
    [
      "We thank Him for our brother, Blessed Cyprian Michael Iwene Tansi, our role model. Today, we are commemorating the 89th Anniversary of his priestly consecration. He was the first Parish Priest.",
      "89th Anniversary of the Priestly Consecration of Blessed Cyprian Michael Iwene Tansi",
    ],
    [
      "We celebrate the 25th anniversary of St Jude Parish, Fegge. May God bless you.",
      "25th Anniversary of St Jude Parish, Fegge",
    ],
    [
      "Today we had the dedication of St Peter's Church, Nsugbe. God is good.",
      "Dedication of St Peter's Church, Nsugbe",
    ],
    [
      "We thank God for the gift of Holy Rosary Specialist Hospital and Maternity, Waterside. We also thank God for all the staff.",
      "Thanksgiving for Holy Rosary Specialist Hospital and Maternity, Waterside",
    ],
    [
      "We thank God today, for the gift of St. Charles Borromeo Specialist Hospital, Onitsha, as the year draws to an end.",
      "Thanksgiving for St. Charles Borromeo Specialist Hospital, Onitsha",
    ],
    [
      "In continuation of our Hospital Pastoral Visitations, we today visited St. Martin’s Specialist Hospital, Ugwuagba-Obosi and offered a Holy Mass.",
      "Visit to St. Martin’s Specialist Hospital, Ugwuagba-Obosi",
    ],
  ])("names the occasion: %s", (text, heading) => {
    expect(findOccasion(text)).toBe(heading);
  });

  it.each([
    "We serve a faithful God, who can never fail in His promises and plans for us.",
    "May the blessing of God Almighty come down on you and your families.",
    "I thank the good people for their reception on my pastoral visit to the Parish today.",
    "We thank God for the gift of life and for His mercies.",
  ])("does not make one up: %s", (text) => {
    expect(findOccasion(text)).toBeNull();
  });
});

describe("written articles", () => {
  it("each has a post number, a heading and a lead", () => {
    for (const [number, article] of Object.entries(articles)) {
      expect(number).toMatch(/^\d{5,25}$/);
      expect(article.title.trim().length).toBeGreaterThan(5);
      expect(article.title.length).toBeLessThanOrEqual(120);
      expect(typeof article.lead).toBe("string");
    }
  });
});

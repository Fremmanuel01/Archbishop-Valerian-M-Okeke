// The Archbishop's 2026 Christmas message, word for word from the final text,
// with the painting from his Christmas card. It is kept with the site so the
// message, its picture and the homepage section always agree. If the Office
// later adds a 2026 Christmas message to the library, that one takes over
// (see getWritings in lib/cms.ts).

const VIDEO_ID = "U4UDtlY-sMY";

const BODY = `**[Watch the Archbishop give this message (video, 4½ minutes)](https://www.youtube.com/watch?v=${VIDEO_ID})**

Grace is the unmerited favour of God towards humans.

In Christianity, grace means God’s kindness and favour including blessings, forgiveness and salvation which we receive not because we deserve them, but because God loves us. Grace is God’s favour given as a gift not based on merit.

We have many examples of Grace in the Bible. For example, in the Gospel of St. Luke, we read that the Angel Gabriel was sent by God to a town in Galilee called Nazareth, to a virgin engaged to a man whose name was Joseph, of the house of David. The virgin’s name was Mary. And he came to her and said, “Hail, full of grace! The Lord is with you” (Lk 1:26-28). As Mary wondered at the greeting, the Angel continued. “Do not be afraid, Mary, for you have found favour with God. And now, you will conceive in your womb and bear a son, and you will name him Jesus. He will be great, and will be called the Son of the Most High, and the Lord God will give to him the throne of his ancestor David… and of his kingdom there will be no end” (Lk 1:30-33).

It is this Grace, this unmerited favour that we are celebrating at Christmas. The Word became flesh and dwelt among us.

It is a time of joy, a time of gratitude to God. It is a time we remember the good news of great joy to the whole world (cf Lk 2:10).

At Christmas we rejoice because we are beneficiaries of the favour done to Mary. It is also a time to celebrate God’s grace in our lives. Since grace is God’s unmerited favour to us, we certainly have a lot of it.

It is therefore an opportune time to share love, forgiveness and favour. It is a time to remember the less privileged, a time to allow God’s favours flow through us to others who may not deserve such.

Let us acknowledge God’s grace in our lives and celebrate it with others.

May the Lord bless us more as we do so.

Happy Christmas!`;

export const CHRISTMAS_2026 = {
  id: 202612,
  title: "2026 CHRISTMAS MESSAGE: CELEBRATING GOD'S GRACE AT CHRISTMAS",
  body: BODY,
  category: "Message",
  occasion: "Christmas 2026",
  date: "2026-12-23",
  cover_photo_url: "/christmas/nativity-2026.jpg",
  pdf_url: null,
};

export const CHRISTMAS_2026_VIDEO = {
  id: VIDEO_ID,
  title: "Celebrating God's Grace at Christmas",
  /** A still from the opening of the recording. */
  still: `https://i.ytimg.com/vi/${VIDEO_ID}/maxres1.jpg`,
  duration: "4:34",
};

/** The homepage section is up until the end of the Christmas season: the
 *  Baptism of the Lord, Sunday 10 January 2027, Nigerian time. */
export function isChristmasSeason(now: Date = new Date()): boolean {
  return now < new Date("2027-01-11T00:00:00+01:00");
}

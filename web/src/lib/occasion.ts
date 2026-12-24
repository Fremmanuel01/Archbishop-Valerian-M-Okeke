// Finds the occasion named in a Facebook post, such as a pastoral visit to a
// parish or an anniversary, to use as the heading until the nightly check has
// written the article (src/data/event-articles.json).
//
// It only repeats names found in the post. If no occasion is plainly named it
// returns null, and the post's opening words are used instead.

const ABBREVIATION = "(?:St|Sts|SS|Rev|Fr|Msgr|Dr|Mt|Sr|Bro|Most Rev|Very Rev)\\.";
const WORD = `(?:${ABBREVIATION}|(?:\\p{Lu}\\.){2,}|\\p{Lu}[\\p{L}\\p{N}’'-]*)`;
const JOIN = "(?:,? (?:(?:of|the|and|in|at|for) ){0,2}|, )";
const NAME = `${WORD}(?:${JOIN}${WORD})*`;
// A place needs more than one word: "the Parish" alone does not say which.
const FULL_NAME = `${WORD}${JOIN}${NAME}`;
const HONOURED = "(?:Blessed|Saint|St\\.|Bishop|Archbishop|Cardinal|Pope|Rev\\. Fr\\.|Fr\\.|Msgr\\.)";

const VISIT = new RegExp(`[Pp]astoral [Vv]isit(?:ation)? (?:to|at|of) (?:the )?(${FULL_NAME})`, "u");
const VISITED = new RegExp(`\\b(?:I|[Ww]e|His Grace)(?: today)? visited (?:the )?(${FULL_NAME})`, "u");
const ANNIVERSARY = new RegExp(
  `(\\d+(?:st|nd|rd|th)|[Ss]ilver|[Gg]olden|[Dd]iamond|[Cc]entenary) ([Aa]nniversary|[Jj]ubilee) of (his|her|the )?((?: ?\\p{Ll}+){0,4}?)(?: of (?:the |our )?)?(${NAME})?(?=[ .,;:!?]|$)`,
  "u",
);
const CEREMONY = new RegExp(
  `((?:[Pp]riestly |[Dd]iaconate |[Ee]piscopal )?[Oo]rdination|[Dd]edication|[Cc]onsecration|[Bb]lessing|[Cc]ommissioning|[Ii]nauguration|[Ii]nstallation|[Ff]uneral(?: Mass)?|[Rr]equiem Mass|[Ff]east|[Ss]olemnity|[Mm]emorial) of (?:the |our )?((?:\\p{Ll}+ ){0,3}?${NAME})`,
  "u",
);
const GIFT = new RegExp(`[Tt]hank (?:the )?(?:Almighty )?God(?: today)?,? for the gift of (?:the )?(${FULL_NAME})`, "u");

const HOLY = /^(?:God|Almighty|Lord|Christ|Jesus|Him|His|Heaven)\b/;
const SMALL = new Set(["of", "the", "and", "in", "at", "for", "to", "a", "his", "her"]);

function headline(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

export function findOccasion(text: string): string | null {
  const flat = text.replace(/\s+/g, " ");

  const visit = flat.match(VISIT);
  if (visit) return headline(`Pastoral Visit to ${visit[1]}`);

  const visited = flat.match(VISITED);
  if (visited) return headline(`Visit to ${visited[1]}`);

  const anniversary = flat.match(ANNIVERSARY);
  if (anniversary) {
    const [, which, kind, owner, event, name] = anniversary;
    if (owner === "his" || owner === "her") {
      // "his ordination": the person is the last one named before it.
      const before = flat.slice(0, anniversary.index);
      const people = [...before.matchAll(new RegExp(`${HONOURED} ${WORD}(?: ${WORD})*`, "gu"))];
      const person = people.at(-1)?.[0];
      const what = flat
        .slice(anniversary.index! + anniversary[0].indexOf(` ${owner}`) + owner.length + 1)
        .match(/^ ((?:[\p{L}]+ )?(?:ordination|consecration|death|birth|priesthood|episcopate|installation))\b/iu)?.[1];
      if (person && what) return headline(`${which} ${kind} of the ${what} of ${person}`);
    } else if (name && !HOLY.test(name)) {
      const middle = event.trim();
      return headline(
        middle ? `${which} ${kind} of the ${middle} of ${name}` : `${which} ${kind} of ${name}`,
      );
    }
  }

  const ceremony = flat.match(CEREMONY);
  if (ceremony && !HOLY.test(ceremony[2])) {
    return headline(`${ceremony[1]} of ${ceremony[2]}`);
  }

  const gift = flat.match(GIFT);
  if (gift && !HOLY.test(gift[1])) return headline(`Thanksgiving for ${gift[1]}`);

  return null;
}

// Nothing is shown when there are no upcoming engagements; the homepage hides
// the section instead of displaying stand-in entries.

export type DiaryEntry = {
  id: string;
  title: string;
  date: string;
  excerpt: string;
  location?: string;
  coverImageUrl?: string;
};

export const FALLBACK_DIARY: DiaryEntry[] = [];

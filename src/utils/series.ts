import type { CollectionEntry } from "astro:content";
import { postFilter } from "./postFilter";

// Posts that belong together. A post joins with `series: "<key>"` in its frontmatter;
// parts are numbered by publish date, oldest first.
export const SERIES = {
  "text-to-sql": {
    title: "Text-to-SQL, tested",
    // TODO(yitzhak): write the two-sentence intro in your own words; this is a draft.
    intro:
      "One question, asked from several sides: where does a text-to-SQL bot actually go wrong? Each post takes a claim from a company that built one, or a guide on how to, and tests it on public questions with known answers.",
  },
  "long-context": {
    title: "Long documents, tested",
    // TODO(yitzhak): write the intro in your own words; this is a draft.
    intro:
      "What happens when you hand a model a lot of text: does it slow down, lose its place, or care where you put the question? Each post tests one piece of advice on real contracts with lawyer-written answers.",
  },
} as const;

export type SeriesKey = keyof typeof SERIES;
export const SERIES_KEYS = Object.keys(SERIES) as [SeriesKey, ...SeriesKey[]];

/** The visible posts in a series, part 1 first. */
export function getSeriesPosts(
  posts: CollectionEntry<"posts">[],
  key: SeriesKey
): CollectionEntry<"posts">[] {
  return posts
    .filter(p => p.data.series === key && postFilter(p))
    .sort(
      (a, b) => a.data.pubDatetime.getTime() - b.data.pubDatetime.getTime()
    );
}

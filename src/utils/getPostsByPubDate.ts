import type { CollectionEntry } from "astro:content";
import { postFilter } from "./postFilter";

type Post = CollectionEntry<"posts">;

/** Visible posts, the one I published most recently first. The Timeline page orders by the article's date instead. */
export function getPostsByPubDate(posts: Post[]): Post[] {
  return posts
    .filter(postFilter)
    .sort(
      (a, b) => b.data.pubDatetime.getTime() - a.data.pubDatetime.getTime()
    );
}

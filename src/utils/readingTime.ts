/**
 * Minutes to read a post's markdown body, rounded up, at least 1.
 *
 * Link URLs, images, photo figures, HTML tags and comments are not read as prose, so they are dropped before
 * counting. 220 words a minute is a common pace for technical prose with numbers.
 */
const WORDS_PER_MINUTE = 220;

export function readingMinutes(body: string | undefined): number {
  const text = (body ?? "")
    .replace(/<!--[\s\S]*?-->/g, " ") // HTML comments, e.g. TODO notes
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images: alt text is for screen readers, not reading time
    .replace(/<figure[\s\S]*?<\/figure>/g, " ") // photos with their credit line, same reason
    .replace(/<[^>]+>/g, " ") // other HTML tags (the text inside them still counts)
    .replace(/\]\([^)]*\)/g, "]") // the URL part of [text](url)
    .replace(/[#*_`>|[\]-]+/g, " "); // markdown marks and table pipes
  const words = text.split(/\s+/).filter(w => /\w/.test(w)).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

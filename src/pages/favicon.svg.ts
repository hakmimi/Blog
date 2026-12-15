import type { APIRoute } from "astro";
import config from "@/config";

// The browser-tab icon: the blog name's initials on the site's teal, built from the
// config title, so it changes by itself when the blog gets its name.
// First letters of the first and last word: "AI & Other Variables" → "AV", "Claim Check" → "CC", "Tested, Not Told" → "TT".
const initials = (title: string) => {
  const words = title.match(/\p{L}[\p{L}\p{N}'-]*/gu) ?? ["?"];
  const picked = words.length > 1 ? [words[0], words.at(-1)!] : [words[0]];
  return picked.map(w => w[0].toUpperCase()).join("");
};

export const GET: APIRoute = () => {
  const text = initials(config.site.title);
  const size = text.length > 1 ? 30 : 40;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#0d9488"/>
  <text x="32" y="33" dominant-baseline="central" text-anchor="middle"
    font-family="Inter, system-ui, -apple-system, 'Segoe UI', sans-serif"
    font-size="${size}" font-weight="700" fill="#ffffff">${text}</text>
</svg>
`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
};

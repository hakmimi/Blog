import { defineAstroPaperConfig } from "./src/types/config";

// Who writes the blog: the sidebar, footer and social links read from here.
// An empty value is hidden on the site, so nothing ever links to a placeholder.
export const profile = {
  name: "Yitzhak Hakmimi",
  tagline:
    "Data scientist. About 15 years with data, statistics, machine learning and, more recently, AI systems.",
  photo: "", // TODO(yitzhak): add public/images/yitzhak.jpg, then set "images/yitzhak.jpg"
  linkedin: "", // TODO(yitzhak): linkedin url
  email: "", // TODO(yitzhak): email
  newsletter: "", // TODO(yitzhak): newsletter url, e.g. a Buttondown sign-up page
  labRepo: "https://github.com/hakmimi/ai-engineering-lab",
};

// TODO(Yitzhak): title, description and author in your own words.
export default defineAstroPaperConfig({
  site: {
    url: "https://hakmimi.github.io/",
    // The blog name. This one value sets the header, <title>, RSS title, OG site name, share
    // images and the favicon initials ("AV"). The URL keeps its /Blog/ base (astro.config.ts).
    title: "AI & Other Variables",
    description: "I test what AI companies say works, investigate unexpected AI behavior, and explore questions of my own — through experiments, not assumptions.",
    author: profile.name,
    profile: "https://github.com/hakmimi",
    ogImage: "default-og.jpg",
    lang: "en",
    timezone: "Asia/Jerusalem",
    dir: "ltr",
  },
  posts: {
    perPage: 6,
    perIndex: 4,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: false, // the archive groups posts by publish month, which would show the dates
    showBackButton: true,
    editPost: { enabled: false },
    search: "pagefind",
    toc: true,
  },
  socials: [
    {
      name: "github",
      url: profile.labRepo,
      linkTitle: "The code and every number, on GitHub",
    },
    ...(profile.linkedin
      ? [
          {
            name: "linkedin",
            url: profile.linkedin,
            linkTitle: `${profile.name} on LinkedIn`,
          },
        ]
      : []),
    ...(profile.email
      ? [
          {
            name: "mail",
            url: `mailto:${profile.email}`,
            linkTitle: `Email ${profile.name}`,
          },
        ]
      : []),
  ],
  shareLinks: [
    {
      name: "linkedin",
      url: "https://www.linkedin.com/sharing/share-offsite/?url=",
      linkTitle: "Share this post on LinkedIn",
    },
    { name: "x",        url: "https://x.com/intent/post?url=" },
    { name: "mail",     url: "mailto:?subject=See%20this%20post&body=" },
  ],
});

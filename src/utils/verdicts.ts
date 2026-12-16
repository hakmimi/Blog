// What the test found about the claim a post checks. Set per post with `verdict:` in the frontmatter.
// `pill` holds the Tailwind classes for the badge in light and dark mode; `hex` is for the
// share image, which is drawn without CSS (text color on background color).
export const VERDICTS = {
  holds: {
    label: "Holds",
    meaning: "The claim held up in my test.",
    pill: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    hex: { fg: "#065f46", bg: "#d1fae5" },
  },
  partly: {
    label: "Partly",
    meaning: "The claim held only part of the way.",
    pill: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
    hex: { fg: "#78350f", bg: "#fef3c7" },
  },
  "not-shown": {
    label: "Not shown",
    meaning: "My test didn't show the claimed effect.",
    pill: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    hex: { fg: "#334155", bg: "#e2e8f0" },
  },
  contradicted: {
    label: "Didn't hold in my test",
    meaning: "The claim didn't hold up in my test.",
    pill: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
    hex: { fg: "#9f1239", bg: "#ffe4e6" },
  },
} as const;

export type VerdictKey = keyof typeof VERDICTS;
export const VERDICT_KEYS = Object.keys(VERDICTS) as [
  VerdictKey,
  ...VerdictKey[],
];

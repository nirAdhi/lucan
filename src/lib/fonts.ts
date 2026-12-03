import localFont from "next/font/local";

/**
 * Typefaces. All three are self-hosted woff2 files committed in src/fonts (PRD s54: the
 * site must build with no network access, so nothing is fetched from Google at build
 * time). Both families are open-licensed (SIL OFL).
 *
 * Headings: Newsreader, a light editorial serif. Variable weight 300-600; headings use 400.
 */
export const displayFont = localFont({
  src: "../fonts/newsreader-variable.woff2",
  weight: "300 600",
  style: "normal",
  display: "swap",
  variable: "--font-display-face",
});

/**
 * The italic of the same serif, for the single emphasis word in a headline
 * (components/ui/Accent.tsx). Not preloaded: it styles a word or two, so it should not
 * compete with the CSS on a slow connection. With display:swap the fallback italic paints
 * first and this swaps in when it arrives.
 */
export const accentFont = localFont({
  src: "../fonts/newsreader-italic-variable.woff2",
  weight: "300 600",
  style: "italic",
  display: "swap",
  variable: "--font-accent-face",
  preload: false,
});

/**
 * Body and UI text: Hanken Grotesk, variable weight 400-700 in one 35KB file. Not
 * preloaded either - the system stack behind it in --font-sans is close in width, so the
 * swap is barely visible and the first paint does not wait for it.
 */
export const bodyFont = localFont({
  src: "../fonts/hankengrotesk-variable.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-body-face",
  preload: false,
});

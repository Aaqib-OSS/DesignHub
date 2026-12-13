import { englishText, type PlainMessageKey } from "@/lib/i18n/translate";
import type { GuidelineSection } from "@/lib/guidelines/types";

/**
 * The messages of the section and page titles. The ids and the English names stay in the data
 * (`guidelineSections`, `GuidelinePage.title`), so the exported book keeps its English titles, and the
 * interface translates them at render time with these keys.
 */
export const sectionTitleKeys = {
  Foundation: "guidelines.sectionTitle.foundation",
  Logo: "guidelines.sectionTitle.logo",
  Color: "guidelines.sectionTitle.color",
  Type: "guidelines.sectionTitle.type",
  Imagery: "guidelines.sectionTitle.imagery",
  UI: "guidelines.sectionTitle.ui",
  Voice: "guidelines.sectionTitle.voice",
  Tokens: "guidelines.sectionTitle.tokens",
} as const satisfies Record<GuidelineSection, PlainMessageKey>;

/** By page id. `downloads` is the page the website export adds after the book's pages. */
export const pageTitleKeys = {
  cover: "guidelines.pageTitle.cover",
  introduction: "guidelines.pageTitle.introduction",
  mission: "guidelines.pageTitle.mission",
  "logo-usage": "guidelines.pageTitle.logoUsage",
  "clear-space": "guidelines.pageTitle.clearSpace",
  "minimum-size": "guidelines.pageTitle.minimumSize",
  "incorrect-usage": "guidelines.pageTitle.incorrectUsage",
  "co-branding": "guidelines.pageTitle.coBranding",
  "color-palette": "guidelines.pageTitle.colorPalette",
  "color-usage": "guidelines.pageTitle.colorUsage",
  "data-visualization": "guidelines.pageTitle.dataVisualization",
  typography: "guidelines.pageTitle.typography",
  "typography-usage": "guidelines.pageTitle.typographyUsage",
  iconography: "guidelines.pageTitle.iconography",
  imagery: "guidelines.pageTitle.imagery",
  illustration: "guidelines.pageTitle.illustration",
  "spacing-layout": "guidelines.pageTitle.spacingLayout",
  motion: "guidelines.pageTitle.motion",
  "ui-components": "guidelines.pageTitle.uiComponents",
  accessibility: "guidelines.pageTitle.accessibility",
  voice: "guidelines.pageTitle.voice",
  "social-media": "guidelines.pageTitle.socialMedia",
  "tokens-color": "guidelines.pageTitle.tokensColor",
  "tokens-scale": "guidelines.pageTitle.tokensScale",
  downloads: "guidelines.pageTitle.downloads",
} as const satisfies Record<string, PlainMessageKey>;

/** The message of a page's title, or undefined for an id the book does not know. */
export function pageTitleKey(id: string): PlainMessageKey | undefined {
  return Object.hasOwn(pageTitleKeys, id) ? pageTitleKeys[id as keyof typeof pageTitleKeys] : undefined;
}

/** The message of a page title written in English (as the report data holds it), or undefined. */
export function pageTitleKeyForEnglish(title: string): PlainMessageKey | undefined {
  return Object.values(pageTitleKeys).find((key) => englishText(key) === title);
}

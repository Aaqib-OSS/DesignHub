import { describe, expect, test } from "vitest";

import { catalogs } from "@/lib/i18n/all-catalogs";
import { en } from "@/lib/i18n/messages/en";
import { guidelinePages } from "@/lib/guidelines/registry";
import { brandMarkdownFiles } from "@/lib/guidelines/markdown";
import { brandSiteFiles } from "@/lib/guidelines/site";
import { guidelineContext } from "@/lib/guidelines/test-context";
import { pageTitleKey, pageTitleKeyForEnglish, pageTitleKeys, sectionTitleKeys } from "@/lib/guidelines/titles";
import { guidelineSections } from "@/lib/guidelines/types";

const translated = ["es", "fr", "hi"] as const;

describe("section and page title messages", () => {
  test("every section has a message that reads as its English name", () => {
    for (const section of guidelineSections) {
      expect(en[sectionTitleKeys[section]], section).toBe(section);
    }
    expect(Object.keys(sectionTitleKeys).sort()).toEqual([...guidelineSections].sort());
  });

  test("every page has a message that reads exactly as its English title", () => {
    for (const page of guidelinePages) {
      const key = pageTitleKey(page.id);
      expect(key, page.id).toBeDefined();
      expect(en[key!], page.id).toBe(page.title);
    }
    // The only extra id is the website's Downloads page.
    expect(Object.keys(pageTitleKeys).filter((id) => !guidelinePages.some((page) => page.id === id))).toEqual([
      "downloads",
    ]);
    expect(en[pageTitleKeys.downloads]).toBe("Downloads");
  });

  test("Spanish, French and Hindi translate every title", () => {
    const keys = [...Object.values(sectionTitleKeys), ...Object.values(pageTitleKeys)];
    for (const language of translated) {
      const catalog: Record<string, string | undefined> = catalogs[language];
      const missing = keys.filter((key) => !catalog[key]);
      expect(missing, language).toEqual([]);
    }
  });

  test("an English title found in the report data maps back to its message", () => {
    expect(pageTitleKeyForEnglish("Mission & Values")).toBe("guidelines.pageTitle.mission");
    expect(pageTitleKeyForEnglish("Downloads")).toBe("guidelines.pageTitle.downloads");
    expect(pageTitleKeyForEnglish("Not a page")).toBeUndefined();
  });
});

describe("the exported book stays in English", () => {
  // The pages of the book are written in English (the text drawn on each page, the website's links), so a
  // translated title would make a book in two languages. The interface translates the titles on screen only.
  const { ctx, pages } = guidelineContext("Acme Labs", []);
  const spanish = (key: keyof typeof en) => (catalogs.es as Record<string, string | undefined>)[key] ?? "";

  test("the contents list (PDF bookmarks and the contents page) uses the English titles", () => {
    expect(ctx.contents.map((entry) => entry.title)).toEqual(pages.map((page) => page.title));
  });

  test("the website export names its pages in English", () => {
    const html = brandSiteFiles(ctx, pages)
      .filter((entry) => entry.name.endsWith(".html"))
      .map((entry) => String(entry.data))
      .join("\n");
    expect(html).toContain("Mission &amp; Values");
    expect(html).toContain("Previous: ");
    for (const key of Object.values(pageTitleKeys)) {
      const english = en[key];
      const other = spanish(key);
      if (other !== english) expect(html, key).not.toContain(other.replace("&", "&amp;"));
    }
  });

  test("the Markdown export names its pages in English", () => {
    const markdown = brandMarkdownFiles(ctx, pages)
      .map((entry) => String(entry.data))
      .join("\n");
    expect(markdown).toContain("Color Palette");
    expect(markdown).not.toContain(spanish("guidelines.pageTitle.colorPalette"));
  });
});

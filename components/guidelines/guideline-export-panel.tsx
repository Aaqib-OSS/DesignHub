"use client";

import "@/lib/i18n/areas/colors";

import { FileText, FileCode2, Globe, ImageDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "@/lib/toast";

import { useI18n } from "@/components/layout/locale-provider";
import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { rasterize } from "@/lib/export/raster";
import { buildBrandBook } from "@/lib/guidelines/book";
import type { GuidelineContext, GuidelinePage } from "@/lib/guidelines/types";
import { slugify } from "@/lib/logo/pack";

type Props = { ctx: GuidelineContext; pages: GuidelinePage[]; page: GuidelinePage | undefined; svg: string };

export function GuidelineExportPanel({ ctx, pages, page, svg }: Props) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [siteBusy, setSiteBusy] = useState(false);
  const [markdownBusy, setMarkdownBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);

  async function downloadBook() {
    setProgress(0);
    try {
      const pdf = await buildBrandBook(ctx, pages, (done, total) => setProgress(Math.round((done / total) * 100)));
      downloadBlob(
        new Blob([pdf.slice().buffer], { type: "application/pdf" }),
        `${slugify(ctx.brand.name)}-brand-guidelines.pdf`,
      );
      toast.success(t("guidelines.export.bookReady"));
    } catch {
      toast.error(t("command.exportFailed"));
    } finally {
      setProgress(null);
    }
  }

  async function downloadSite() {
    setSiteBusy(true);
    try {
      const { buildBrandSite } = await import("@/lib/guidelines/site");
      const zip = buildBrandSite(ctx, pages);
      downloadBlob(
        new Blob([zip.slice().buffer], { type: "application/zip" }),
        `${slugify(ctx.brand.name)}-brand-site.zip`,
      );
      toast.success(t("guidelines.export.websiteReady"), {
        description: t("guidelines.export.websiteDescription"),
      });
    } catch {
      toast.error(t("command.exportFailed"));
    } finally {
      setSiteBusy(false);
    }
  }

  async function downloadMarkdown() {
    setMarkdownBusy(true);
    try {
      const { buildBrandMarkdown } = await import("@/lib/guidelines/markdown");
      const zip = buildBrandMarkdown(ctx, pages);
      downloadBlob(
        new Blob([zip.slice().buffer], { type: "application/zip" }),
        `${slugify(ctx.brand.name)}-brand-markdown.zip`,
      );
      toast.success(t("guidelines.export.markdownReady"), {
        description: t("guidelines.export.markdownDescription"),
      });
    } catch {
      toast.error(t("command.exportFailed"));
    } finally {
      setMarkdownBusy(false);
    }
  }

  async function downloadPage() {
    if (!page) return;
    setBusy(true);
    try {
      const image = await rasterize(svg, 2);
      downloadBlob(
        new Blob([image.bytes.slice().buffer], { type: "image/png" }),
        `${slugify(ctx.brand.name)}-guidelines-${page.id}.png`,
      );
      toast.success(t("command.downloadReady"));
    } catch {
      toast.error(t("command.exportFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h2 className="text-sm font-medium">{t("colors.tab.export")}</h2>
      <p className="text-xs text-muted-foreground">
        {t("guidelines.export.pagesLive", { count: ctx.contents.length })}
      </p>
      <Button onClick={downloadBook} disabled={progress !== null || pages.length === 0}>
        {progress !== null ? <Loader2 className="animate-spin" /> : <FileText />}
        {progress !== null ? t("guidelines.export.rendering", { percent: progress }) : t("guidelines.export.bookPdf")}
      </Button>
      {progress !== null ? (
        <div
          role="progressbar"
          aria-label={t("guidelines.export.progressLabel")}
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full bg-brand transition-[width] duration-200" style={{ width: `${progress}%` }} />
        </div>
      ) : null}
      <Button variant="outline" onClick={downloadSite} disabled={siteBusy || pages.length === 0}>
        {siteBusy ? <Loader2 className="animate-spin" /> : <Globe />} {t("guidelines.export.downloadWebsite")}
      </Button>
      <Button variant="outline" onClick={downloadMarkdown} disabled={markdownBusy || pages.length === 0}>
        {markdownBusy ? <Loader2 className="animate-spin" /> : <FileCode2 />} {t("a11y.report.downloadMarkdown")}
      </Button>
      <Button variant="outline" onClick={downloadPage} disabled={!svg || busy}>
        {busy ? <Loader2 className="animate-spin" /> : <ImageDown />} {t("guidelines.export.thisPagePng")}
      </Button>
    </>
  );
}

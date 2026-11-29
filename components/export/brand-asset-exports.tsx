"use client";

import { Download, FileArchive, FileText, Loader2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "@/lib/toast";

import { AssetCard } from "@/components/export/asset-card";
import { useI18n } from "@/components/layout/locale-provider";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { useBrandTokens } from "@/hooks/use-brand";
import { useGuidelineBase } from "@/hooks/use-guideline-context";
import { useSocialContext } from "@/hooks/use-social-context";
import { useVariantContext } from "@/hooks/use-variant-context";
import { brandJson } from "@/lib/brand/json";
import { downloadBlob, downloadText } from "@/lib/download";
import { svgToDataUrl } from "@/lib/icons/svg";
import { slugify } from "@/lib/logo/pack";
import { useBrandStore } from "@/store/brand-store";
import { useGuidelinesStore } from "@/store/guidelines-store";
import { useLogoStore } from "@/store/logo-store";
import { useSocialStore } from "@/store/social-store";

type Job = "book" | "logo" | "social";

const pdfBlob = (bytes: Uint8Array, type: string) => new Blob([bytes.slice().buffer], { type });

/** Brand-level files: the brand JSON, the brand book, and the logo and social packs. */
export function BrandAssetExports() {
  const { t } = useI18n();
  const brand = useBrandTokens();
  const voice = useBrandStore((state) => state.profile.voice);
  const mission = useBrandStore((state) => state.profile.mission);
  const guidelineBase = useGuidelineBase();
  const excluded = useGuidelinesStore((state) => state.excluded);
  const variantCtx = useVariantContext();
  const clearSpace = useLogoStore((state) => state.clearSpace);
  const socialCtx = useSocialContext();
  const packSelection = useSocialStore((state) => state.packSelection);
  const [job, setJob] = useState<{ id: Job; progress: number } | null>(null);
  const json = useMemo(() => brandJson(brand, voice, mission), [brand, voice, mission]);
  const base = slugify(brand.name);

  // Heavy builders load on demand, so the Export Engine stays fast to open.
  async function run(id: Job) {
    setJob({ id, progress: 0 });
    const progress = (done: number, total: number) => setJob({ id, progress: Math.round((done / total) * 100) });
    try {
      if (id === "book") {
        const { buildBrandBookFrom } = await import("@/lib/guidelines/book");
        const pdf = await buildBrandBookFrom(guidelineBase, excluded, progress);
        downloadBlob(pdfBlob(pdf, "application/pdf"), `${base}-brand-guidelines.pdf`);
      }
      if (id === "logo") {
        const { buildLogoPack } = await import("@/lib/logo/pack");
        const zip = await buildLogoPack(variantCtx, clearSpace);
        downloadBlob(pdfBlob(zip, "application/zip"), `${base}-logo-pack.zip`);
      }
      if (id === "social") {
        const { buildSocialPack } = await import("@/lib/social/pack");
        const zip = await buildSocialPack(socialCtx, progress, packSelection);
        downloadBlob(pdfBlob(zip, "application/zip"), `${base}-social.zip`);
      }
      toast.success(t("command.downloadReady"));
    } catch {
      toast.error(t("export.failed.browser"));
    } finally {
      setJob(null);
    }
  }

  const busy = (id: Job) =>
    job?.id === id ? (
      <>
        <Loader2 className="animate-spin" /> {job.progress ? `${job.progress}%` : t("export.working")}
      </>
    ) : null;

  return (
    <section aria-labelledby="brand-assets-title" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="brand-assets-title" className="text-lg font-medium">
          {t("export.brand.title")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("export.brand.subtitle", { name: brand.name })}</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AssetCard
          title={t("export.brand.json.title")}
          description={t("export.brand.json.description")}
          preview={
            <div className="flex size-full items-center justify-center gap-3 bg-surface-raised">
              {/* eslint-disable-next-line @next/next/no-img-element -- sanitized SVG data URL */}
              <img src={svgToDataUrl(brand.logo.svg)} alt="" className="size-10 object-contain" />
              <span className="flex h-6 overflow-hidden rounded">
                {brand.colors.all.map((color) => (
                  <span key={color.id} className="w-4" style={{ background: color.hex }} />
                ))}
              </span>
            </div>
          }
          actions={
            <>
              <CopyButton value={json} variant="outline" size="sm" toastMessage={t("export.toast.brandJson")}>
                {t("copy.label")}
              </CopyButton>
              <Button variant="outline" size="sm" onClick={() => downloadText(json, `${base}.brand.json`)}>
                <Download /> brand.json
              </Button>
            </>
          }
        />
        <AssetCard
          title={t("export.brand.guidelines.title")}
          description={t("export.brand.guidelines.description")}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => run("book")} disabled={job !== null}>
                {busy("book") ?? (
                  <>
                    <FileText /> PDF
                  </>
                )}
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/guidelines">{t("export.edit")}</Link>
              </Button>
            </>
          }
        />
        <AssetCard
          title={t("export.brand.logo.title")}
          description={t("export.brand.logo.description")}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => run("logo")} disabled={job !== null}>
                {busy("logo") ?? (
                  <>
                    <FileArchive /> ZIP
                  </>
                )}
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/logo">{t("export.edit")}</Link>
              </Button>
            </>
          }
        />
        <AssetCard
          title={t("export.brand.social.title")}
          description={t("export.brand.social.description")}
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => run("social")}
                disabled={job !== null || packSelection?.length === 0}
              >
                {busy("social") ?? (
                  <>
                    <FileArchive /> ZIP
                  </>
                )}
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/social">{t("export.edit")}</Link>
              </Button>
            </>
          }
        />
      </ul>
    </section>
  );
}

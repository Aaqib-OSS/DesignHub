"use client";

import "@/lib/i18n/areas/logo";

import dynamic from "next/dynamic";
import { useMemo } from "react";

import { SvgPreviewCanvas } from "@/components/canvas/svg-preview-canvas";
import { StudioLayout } from "@/components/layout/studio-layout";
import { useI18n } from "@/components/layout/locale-provider";
import { LogoDocumentPanel } from "@/components/logo/logo-document-panel";
import { LogoEditorPanel } from "@/components/logo/logo-editor-panel";
import { LogoGuidesPanel } from "@/components/logo/logo-guides-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBrandTokens } from "@/hooks/use-brand";
import { brandSurface } from "@/lib/brand/theme";
import { composeLogoWithGuides } from "@/lib/logo/compose";
import { useLogoStore } from "@/store/logo-store";

// The variants tab and the export panel are reached after the first look at the logo; their code (the pack builders,
// the rasterizer, the variant renderers) loads when they are first shown. The skeleton holds their height.
const LogoVariants = dynamic(() => import("@/components/logo/logo-variants").then((m) => m.LogoVariants), {
  loading: () => <div aria-hidden="true" className="h-72 rounded-lg border border-dashed bg-muted/30" />,
});
const LogoExportPanel = dynamic(() => import("@/components/logo/logo-export-panel").then((m) => m.LogoExportPanel), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="h-64 rounded-lg border border-dashed bg-muted/30" />,
});

export function LogoWorkspace() {
  const { t } = useI18n();
  const brand = useBrandTokens();
  const guides = useLogoStore((state) => state.guides);
  const clearSpace = useLogoStore((state) => state.clearSpace);
  const backdrop = useLogoStore((state) => state.backdrop);

  const composed = useMemo(() => {
    const background =
      backdrop === "light"
        ? brandSurface(brand, "light").background
        : backdrop === "dark"
          ? brandSurface(brand, "dark").background
          : backdrop === "brand"
            ? (brand.colors.primary[0] ?? null)
            : null;
    return composeLogoWithGuides(brand.logo.svg, { ...guides, clearSpaceRatio: clearSpace, background });
  }, [brand, guides, clearSpace, backdrop]);

  return (
    <StudioLayout
      id="logo"
      controls={
        <>
          <LogoDocumentPanel />
          <LogoGuidesPanel />
          <LogoEditorPanel />
        </>
      }
      preview={
        <Tabs defaultValue="guides" className="min-h-0 flex-1 gap-4">
          <TabsList aria-label={t("logo.views")}>
            <TabsTrigger value="guides">{t("logo.tab.guides")}</TabsTrigger>
            <TabsTrigger value="variants">{t("logo.tab.variants")}</TabsTrigger>
          </TabsList>
          <TabsContent value="guides" className="flex min-h-0 flex-col">
            <SvgPreviewCanvas svg={composed} label={t("logo.preview.withGuides", { name: brand.name })} />
          </TabsContent>
          <TabsContent value="variants">
            <LogoVariants />
          </TabsContent>
        </Tabs>
      }
      output={<LogoExportPanel />}
    />
  );
}

"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import { A11yColorsPanel } from "@/components/accessibility/a11y-colors-panel";
import { VisionFilters } from "@/components/accessibility/vision-filters";
import { VisionPreview } from "@/components/accessibility/vision-preview";
import { ContrastResults } from "@/components/accessibility/contrast-results";
import { FocusIndicatorResults } from "@/components/accessibility/focus-indicator-results";
import { GradientContrastResults } from "@/components/accessibility/gradient-contrast-results";
import { A11yReportPanel } from "@/components/accessibility/a11y-report-panel";
import { useIsAdvanced } from "@/components/ui/advanced";
import { useI18n } from "@/components/layout/locale-provider";
import { StudioLayout } from "@/components/layout/studio-layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGoogleFonts } from "@/hooks/use-google-font";
import { useFontMeta } from "@/hooks/use-font-catalog";
import { useA11yReport } from "@/hooks/use-a11y-report";
import { useA11yStore } from "@/store/a11y-store";
import type { A11yTab } from "@/types/a11y";

/** Holds a lazily loaded panel's place until its code arrives, so the page does not jump. */
function PanelSkeleton({ height = "h-56" }: { height?: string }) {
  return <div aria-hidden="true" className={`${height} rounded-lg border border-dashed border-border bg-muted/30`} />;
}

// Only the Contrast tab is open on a first visit. The other tabs' panels load when their tab is first opened.
const VisionPanel = dynamic(() => import("@/components/accessibility/vision-panel").then((m) => m.VisionPanel), {
  loading: () => <PanelSkeleton />,
});
const PaletteVisionResults = dynamic(
  () => import("@/components/accessibility/palette-vision-results").then((m) => m.PaletteVisionResults),
  { loading: () => <PanelSkeleton height="h-40" /> },
);
const A11yTypePanel = dynamic(() => import("@/components/accessibility/a11y-type-panel").then((m) => m.A11yTypePanel), {
  loading: () => <PanelSkeleton />,
});
const ReadabilityPanel = dynamic(
  () => import("@/components/accessibility/readability-panel").then((m) => m.ReadabilityPanel),
  { loading: () => <PanelSkeleton /> },
);
const TextSpacingPanel = dynamic(
  () => import("@/components/accessibility/text-spacing-panel").then((m) => m.TextSpacingPanel),
  { loading: () => <PanelSkeleton /> },
);
const HeadingsResults = dynamic(
  () => import("@/components/accessibility/headings-results").then((m) => m.HeadingsResults),
  { loading: () => <PanelSkeleton height="h-40" /> },
);
const TargetsPanel = dynamic(() => import("@/components/accessibility/targets-panel").then((m) => m.TargetsPanel), {
  loading: () => <PanelSkeleton />,
});
const TargetsPreview = dynamic(
  () => import("@/components/accessibility/targets-preview").then((m) => m.TargetsPreview),
  { loading: () => <PanelSkeleton /> },
);
const MotionResults = dynamic(() => import("@/components/accessibility/motion-results").then((m) => m.MotionResults), {
  loading: () => <PanelSkeleton />,
});

const tabs = ["contrast", "vision", "readability", "targets", "motion"] as const satisfies readonly A11yTab[];
/** Tabs only Advanced mode shows. Their results are still in the report, which is the same in both modes. */
const advancedTabs: readonly A11yTab[] = ["vision", "targets", "motion"];

export function A11yWorkspace() {
  const { t } = useI18n();
  const stored = useA11yStore((state) => state.tab);
  const advanced = useIsAdvanced();
  // Leaving Advanced while an Advanced tab is open returns to Contrast; the choice itself is kept.
  const tab = !advanced && advancedTabs.includes(stored) ? "contrast" : stored;
  const setTab = useA11yStore((state) => state.setTab);
  const typography = useA11yStore((state) => state.typography);
  useGoogleFonts([useFontMeta(typography.family)]);
  const [compare, setCompare] = useState(false);

  const report = useA11yReport();

  return (
    <StudioLayout
      id="accessibility"
      controls={
        <Tabs value={tab} onValueChange={(value) => setTab(value as A11yTab)} className="gap-4">
          <TabsList aria-label={t("a11y.tabs.label")} className="h-auto w-full flex-wrap">
            {tabs
              .filter((item) => advanced || !advancedTabs.includes(item))
              .map((item) => (
                <TabsTrigger key={item} value={item} className="h-auto min-w-fit px-1.5 py-1.5 text-xs">
                  {t(`a11y.tab.${item}`)}
                </TabsTrigger>
              ))}
          </TabsList>
          <TabsContent value="contrast" className="flex flex-col gap-4">
            <A11yColorsPanel />
            <ContrastResults />
            <FocusIndicatorResults />
            <GradientContrastResults />
          </TabsContent>
          <TabsContent value="vision" className="flex flex-col gap-4">
            <VisionPanel compare={compare} onCompareChange={setCompare} />
            <PaletteVisionResults section={report.sections.paletteVision} />
          </TabsContent>
          <TabsContent value="readability" className="flex flex-col gap-4">
            <A11yTypePanel />
            <ReadabilityPanel />
            <TextSpacingPanel />
            <HeadingsResults section={report.sections.headings} />
          </TabsContent>
          <TabsContent value="targets" className="flex flex-col gap-4">
            <TargetsPanel />
          </TabsContent>
          <TabsContent value="motion" className="flex flex-col gap-4">
            <MotionResults section={report.sections.motion} />
          </TabsContent>
        </Tabs>
      }
      preview={
        <>
          <VisionFilters />
          {tab === "targets" ? <TargetsPreview /> : null}
          <VisionPreview compare={compare} />
        </>
      }
      output={<A11yReportPanel report={report} />}
    />
  );
}

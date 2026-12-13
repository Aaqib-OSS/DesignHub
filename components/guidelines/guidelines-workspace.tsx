"use client";

import "@/lib/i18n/areas/brand";

import { Moon, Sun } from "lucide-react";
import { useMemo } from "react";

import { useI18n } from "@/components/layout/locale-provider";
import { SvgPreviewCanvas } from "@/components/canvas/svg-preview-canvas";
import { GuidelineExportPanel } from "@/components/guidelines/guideline-export-panel";
import { GuidelineMissionPanel } from "@/components/guidelines/guideline-mission-panel";
import { GuidelinePageList } from "@/components/guidelines/guideline-page-list";
import { GuidelineVoicePanel } from "@/components/guidelines/guideline-voice-panel";
import { StudioLayout } from "@/components/layout/studio-layout";
import { Panel } from "@/components/ui/panel";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useGuidelineContext } from "@/hooks/use-guideline-context";
import { getGuidelinePage, guidelinePages } from "@/lib/guidelines/registry";
import { pageTitleKey } from "@/lib/guidelines/titles";
import { coverStyles, type CoverStyle } from "@/lib/guidelines/types";
import type { MessageKey } from "@/lib/i18n/translate";
import { useGuidelinesStore } from "@/store/guidelines-store";
import type { BrandMode } from "@/types/brand";

/** The message of each cover style label. The ids stay as they are. */
const coverStyleKeys = {
  gradient: "guidelines.cover.gradient",
  minimal: "guidelines.cover.minimal",
  editorial: "guidelines.cover.editorial",
} as const satisfies Record<CoverStyle, MessageKey>;

export function GuidelinesWorkspace() {
  const { t } = useI18n();
  const { ctx, pages } = useGuidelineContext();
  const selected = useGuidelinesStore((state) => state.selected);
  const mode = useGuidelinesStore((state) => state.mode);
  const setMode = useGuidelinesStore((state) => state.setMode);
  const coverStyle = useGuidelinesStore((state) => state.coverStyle);
  const setCoverStyle = useGuidelinesStore((state) => state.setCoverStyle);
  const page = getGuidelinePage(selected) ?? guidelinePages[0];
  const titleKey = page ? pageTitleKey(page.id) : undefined;
  const number = ctx.contents.find((entry) => entry.id === page?.id)?.number ?? 0;
  const svg = useMemo(() => (page ? page.render(ctx, number) : ""), [page, ctx, number]);

  return (
    <StudioLayout
      id="guidelines"
      controls={
        <>
          <Panel title={t("guidelines.pages.title")} description={t("guidelines.pages.description")}>
            <ToggleGroup
              type="single"
              value={mode}
              onValueChange={(value) => value && setMode(value as BrandMode)}
              aria-label={t("guidelines.bookTheme")}
              className="w-full"
            >
              <ToggleGroupItem value="light" className="flex-1">
                <Sun /> {t("brand.preview.light")}
              </ToggleGroupItem>
              <ToggleGroupItem value="dark" className="flex-1">
                <Moon /> {t("brand.preview.dark")}
              </ToggleGroupItem>
            </ToggleGroup>
            <GuidelinePageList />
          </Panel>
          {page?.id === "cover" && (
            <Panel title={t("guidelines.cover.title")} description={t("guidelines.cover.description")}>
              <ToggleGroup
                type="single"
                value={coverStyle}
                onValueChange={(value) => value && setCoverStyle(value as CoverStyle)}
                aria-label={t("guidelines.cover.title")}
                className="w-full"
              >
                {coverStyles.map((item) => (
                  <ToggleGroupItem key={item.value} value={item.value} className="flex-1">
                    {t(coverStyleKeys[item.value])}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Panel>
          )}
          <GuidelineMissionPanel />
          <GuidelineVoicePanel />
        </>
      }
      preview={
        svg && page ? (
          <SvgPreviewCanvas
            svg={svg}
            label={t("guidelines.preview.label", { title: titleKey ? t(titleKey) : page.title })}
            defaultBackdrop="checker"
          />
        ) : (
          <div className="flex min-h-80 flex-1 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
            {t("guidelines.pages.pick")}
          </div>
        )
      }
      output={<GuidelineExportPanel ctx={ctx} pages={pages} page={page} svg={svg} />}
    />
  );
}

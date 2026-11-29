"use client";

import { useI18n } from "@/components/layout/locale-provider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Panel } from "@/components/ui/panel";
import { Textarea } from "@/components/ui/textarea";
import { useBrandStore } from "@/store/brand-store";
import type { BrandVoice } from "@/types/brand";

const toList = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

/** Edits the brand voice in the brand profile; the Voice & Tone page reads it from there. */
export function GuidelineVoicePanel() {
  const { t } = useI18n();
  const voice = useBrandStore((state) => state.profile.voice);
  const updateVoice = useBrandStore((state) => state.updateVoice);

  const listField = (key: "personality" | "dos" | "donts", label: string, hint: string) => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`voice-${key}`}>{label}</Label>
      <Input
        id={`voice-${key}`}
        defaultValue={voice[key].join(", ")}
        key={voice[key].join("|")}
        onBlur={(event) => updateVoice({ [key]: toList(event.target.value) } as Partial<BrandVoice>)}
        className="h-8 text-sm"
        aria-describedby={`voice-${key}-hint`}
      />
      <span id={`voice-${key}-hint`} className="text-[11px] text-subtle-foreground">
        {hint}
      </span>
    </div>
  );

  return (
    <Panel title={t("guidelines.voice.title")} description={t("guidelines.savedToProfile")}>
      {listField("personality", t("guidelines.voice.personality"), t("guidelines.voice.personalityHint"))}
      {listField("dos", t("guidelines.voice.do"), t("guidelines.voice.commaSeparated"))}
      {listField("donts", t("guidelines.voice.dont"), t("guidelines.voice.commaSeparated"))}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="voice-sample">{t("guidelines.voice.sample")}</Label>
        <Textarea
          id="voice-sample"
          value={voice.sample}
          maxLength={220}
          onChange={(event) => updateVoice({ sample: event.target.value })}
          className="min-h-20 text-sm"
        />
      </div>
    </Panel>
  );
}

"use client";

import Link from "next/link";

import { ColorField } from "@/components/effects/fields";
import { useI18n } from "@/components/layout/locale-provider";
import { SliderField } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useEffectContext } from "@/hooks/use-effect-context";
import { skeletonColors } from "@/lib/effects/skeleton";
import { useEffectSettings, useEffectsStore } from "@/store/effects-store";
import type { PlainMessageKey } from "@/lib/i18n/translate";
import type { SkeletonSource, SkeletonTone } from "@/types/effects";

const sources: { value: SkeletonSource; label: PlainMessageKey }[] = [
  { value: "brand", label: "effects.field.brand" },
  { value: "custom", label: "effects.field.custom" },
];

const tones: { value: SkeletonTone; label: PlainMessageKey }[] = [
  { value: "light", label: "effects.field.lightPage" },
  { value: "dark", label: "effects.field.darkPage" },
];

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: PlainMessageKey }[];
  onChange: (value: T) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <ToggleGroup
        type="single"
        value={value}
        onValueChange={(next) => next && onChange(next as T)}
        aria-label={label}
        className="w-full"
      >
        {options.map((option) => (
          <ToggleGroupItem key={option.value} value={option.value} className="flex-1">
            {t(option.label)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

export function SkeletonControls() {
  const { t } = useI18n();
  const s = useEffectSettings("skeleton");
  const update = useEffectsStore((state) => state.update);
  const set = (patch: Partial<typeof s>) => update("skeleton", patch);
  const colors = skeletonColors(s, useEffectContext());

  return (
    <>
      <Choice
        label={t("effects.gradientText.colorsFrom")}
        value={s.source}
        options={sources}
        onChange={(source) => set({ source })}
      />
      {s.source === "brand" ? (
        <>
          <Choice label={t("effects.field.sitsOn")} value={s.tone} options={tones} onChange={(tone) => set({ tone })} />
          <div className="flex flex-col gap-1.5">
            <div aria-hidden="true" className="flex h-8 overflow-hidden rounded-md border">
              <span className="flex-1" style={{ background: colors.base }} />
              <span className="flex-1" style={{ background: colors.highlight }} />
            </div>
            <Link
              href="/colors"
              className="self-end text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {t("effects.skeleton.editNeutrals")}
            </Link>
          </div>
        </>
      ) : (
        <>
          <ColorField label={t("effects.field.block")} value={s.base} onChange={(base) => set({ base })} />
          <ColorField
            label={t("effects.field.highlight")}
            value={s.highlight}
            onChange={(highlight) => set({ highlight })}
          />
        </>
      )}
      <SliderField
        label={t("effects.field.speed")}
        value={s.speed}
        min={0.6}
        max={4}
        step={0.1}
        onChange={(speed) => set({ speed })}
        format={(value) => `${value.toFixed(1)}s / sweep`}
      />
      <SliderField
        label={t("effects.field.angle")}
        value={s.angle}
        min={0}
        max={180}
        onChange={(angle) => set({ angle })}
        format={(value) => `${value}°`}
      />
      <SliderField
        label={t("effects.field.radius")}
        value={s.radius}
        min={0}
        max={48}
        onChange={(radius) => set({ radius })}
        format={(value) => `${value}px`}
      />
    </>
  );
}

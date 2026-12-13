"use client";

import { ColorField } from "@/components/effects/fields";
import { useI18n } from "@/components/layout/locale-provider";
import { SliderField } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useEffectSettings, useEffectsStore } from "@/store/effects-store";
import type { PlainMessageKey } from "@/lib/i18n/translate";
import type { LongShadowTarget } from "@/types/effects";

const targets: { value: LongShadowTarget; label: PlainMessageKey }[] = [
  { value: "box", label: "effects.field.box" },
  { value: "text", label: "effects.category.text" },
];

export function LongShadowControls() {
  const { t } = useI18n();
  const s = useEffectSettings("long-shadow");
  const update = useEffectsStore((state) => state.update);
  const set = (patch: Partial<typeof s>) => update("long-shadow", patch);
  const pxFormat = (value: number) => `${value}px`;

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label>{t("effects.longShadow.target")}</Label>
        <ToggleGroup
          type="single"
          value={s.target}
          onValueChange={(value) => value && set({ target: value as LongShadowTarget })}
          aria-label={t("effects.longShadow.target")}
          className="w-full"
        >
          {targets.map((target) => (
            <ToggleGroupItem key={target.value} value={target.value} className="flex-1">
              {t(target.label)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <SliderField
        label={t("effects.field.angle")}
        value={s.angle}
        min={0}
        max={359}
        onChange={(angle) => set({ angle })}
        format={(value) => `${value}°`}
      />
      <SliderField
        label={t("effects.field.length")}
        value={s.length}
        min={4}
        max={120}
        onChange={(length) => set({ length })}
        format={pxFormat}
      />
      <ColorField label={t("effects.field.shadowColor")} value={s.color} onChange={(color) => set({ color })} />
      <SliderField
        label={t("effects.field.fade")}
        value={s.fade}
        min={0}
        max={1}
        step={0.01}
        onChange={(fade) => set({ fade })}
        format={(value) => `${Math.round(value * 100)}%`}
      />
      {s.target === "box" ? (
        <>
          <ColorField label={t("effects.field.fill")} value={s.fill} onChange={(fill) => set({ fill })} />
          <SliderField
            label={t("effects.field.cornerRadius")}
            value={s.radius}
            min={0}
            max={48}
            onChange={(radius) => set({ radius })}
            format={pxFormat}
          />
        </>
      ) : null}
    </>
  );
}

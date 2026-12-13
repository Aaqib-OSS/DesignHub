"use client";

import { ColorField } from "@/components/effects/fields";
import { useI18n } from "@/components/layout/locale-provider";
import { SliderField } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useEffectSettings, useEffectsStore } from "@/store/effects-store";
import type { PlainMessageKey } from "@/lib/i18n/translate";
import type { ButtonPressEasing } from "@/types/effects";

const easings: { value: ButtonPressEasing; label: PlainMessageKey }[] = [
  { value: "ease-out", label: "effects.field.easeOut" },
  { value: "ease-in-out", label: "effects.field.easeInOut" },
  { value: "spring", label: "effects.field.spring" },
  { value: "linear", label: "effects.field.linear" },
];

export function ButtonPressControls() {
  const { t } = useI18n();
  const s = useEffectSettings("button-press");
  const update = useEffectsStore((state) => state.update);
  const set = (patch: Partial<typeof s>) => update("button-press", patch);
  const pxFormat = (value: number) => `${value}px`;

  return (
    <>
      <ColorField label={t("effects.field.buttonColor")} value={s.fill} onChange={(fill) => set({ fill })} />
      <SliderField
        label={t("effects.field.liftOnHover")}
        value={s.lift}
        min={0}
        max={12}
        step={0.5}
        onChange={(lift) => set({ lift })}
        format={pxFormat}
      />
      <SliderField
        label={t("effects.field.pressDepth")}
        value={s.press}
        min={0}
        max={8}
        step={0.5}
        onChange={(press) => set({ press })}
        format={pxFormat}
      />
      <SliderField
        label={t("effects.field.duration")}
        value={s.duration}
        min={50}
        max={600}
        step={10}
        onChange={(duration) => set({ duration })}
        format={(value) => `${value}ms`}
      />
      <div className="flex flex-col gap-2">
        <Label>{t("effects.easing")}</Label>
        <ToggleGroup
          type="single"
          value={s.easing}
          onValueChange={(value) => value && set({ easing: value as ButtonPressEasing })}
          aria-label={t("effects.easing")}
          className="w-full flex-wrap"
        >
          {easings.map((easing) => (
            <ToggleGroupItem key={easing.value} value={easing.value} className="flex-1">
              {t(easing.label)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <SliderField
        label={t("effects.field.radius")}
        value={s.radius}
        min={0}
        max={32}
        onChange={(radius) => set({ radius })}
        format={pxFormat}
      />
      <p className="text-xs text-muted-foreground">{t("effects.buttonPress.reducedMotion")}</p>
    </>
  );
}

"use client";

import { ColorField, SwitchField } from "@/components/effects/fields";
import { useI18n } from "@/components/layout/locale-provider";
import { SliderField } from "@/components/ui/field";
import { useEffectSettings, useEffectsStore } from "@/store/effects-store";

export function TextOutlineControls() {
  const { t } = useI18n();
  const s = useEffectSettings("text-outline");
  const update = useEffectsStore((state) => state.update);
  const set = (patch: Partial<typeof s>) => update("text-outline", patch);
  const pxFormat = (value: number) => `${value}px`;

  return (
    <>
      <ColorField label={t("effects.field.outlineColor")} value={s.color} onChange={(color) => set({ color })} />
      <SliderField
        label={t("effects.field.outlineWidth")}
        value={s.width}
        min={0.5}
        max={12}
        step={0.5}
        onChange={(width) => set({ width })}
        format={pxFormat}
      />
      <SwitchField label={t("effects.field.hollowLetters")} checked={s.hollow} onChange={(hollow) => set({ hollow })} />
      {s.hollow ? null : (
        <ColorField label={t("effects.field.fill")} value={s.fill} onChange={(fill) => set({ fill })} />
      )}
      <SwitchField
        label={t("effects.field.offsetShadowCopy")}
        checked={s.shadow}
        onChange={(shadow) => set({ shadow })}
      />
      {s.shadow ? (
        <>
          <SliderField
            label={t("effects.field.shadowX")}
            value={s.shadowX}
            min={-24}
            max={24}
            onChange={(shadowX) => set({ shadowX })}
            format={pxFormat}
          />
          <SliderField
            label={t("effects.field.shadowY")}
            value={s.shadowY}
            min={-24}
            max={24}
            onChange={(shadowY) => set({ shadowY })}
            format={pxFormat}
          />
          <ColorField
            label={t("effects.field.shadowColor")}
            value={s.shadowColor}
            onChange={(shadowColor) => set({ shadowColor })}
          />
        </>
      ) : null}
    </>
  );
}

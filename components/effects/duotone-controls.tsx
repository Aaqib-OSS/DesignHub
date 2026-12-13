"use client";

import { ColorField } from "@/components/effects/fields";
import { useI18n } from "@/components/layout/locale-provider";
import { SliderField } from "@/components/ui/field";
import { useEffectSettings, useEffectsStore } from "@/store/effects-store";

export function DuotoneControls() {
  const { t } = useI18n();
  const s = useEffectSettings("duotone");
  const update = useEffectsStore((state) => state.update);
  const set = (patch: Partial<typeof s>) => update("duotone", patch);

  return (
    <>
      <ColorField label={t("effects.field.shadowColor")} value={s.shadow} onChange={(shadow) => set({ shadow })} />
      <ColorField
        label={t("effects.field.highlightColor")}
        value={s.highlight}
        onChange={(highlight) => set({ highlight })}
      />
      <SliderField
        label={t("effects.field.strength")}
        value={s.strength}
        min={0}
        max={1}
        step={0.01}
        onChange={(strength) => set({ strength })}
        format={(v) => `${Math.round(v * 100)}%`}
      />
    </>
  );
}

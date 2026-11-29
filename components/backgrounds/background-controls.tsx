"use client";

import { Dices, RotateCcw } from "lucide-react";

import { ColorList } from "@/components/backgrounds/color-list";
import { GeneratorPicker } from "@/components/backgrounds/generator-picker";
import { useI18n } from "@/components/layout/locale-provider";
import { Advanced } from "@/components/ui/advanced";
import { Button } from "@/components/ui/button";
import { SliderField } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { Panel } from "@/components/ui/panel";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useHotkey } from "@/hooks/use-hotkeys";
import { variantOf } from "@/lib/background/family";
import { getGenerator } from "@/lib/background/registry";
import type { MessageKey } from "@/lib/i18n/translate";
import { useBackgroundStore } from "@/store/background-store";
import type { HalftoneGradientChoice } from "@/types/background";

const sizes = [
  { id: "1600x900", name: "background.size.desktop" },
  { id: "1920x1080", name: "background.size.fullHd" },
  { id: "1200x630", name: "background.size.openGraph" },
  { id: "1080x1080", name: "background.size.square" },
  { id: "1080x1920", name: "background.size.story" },
] as const satisfies readonly { id: string; name: MessageKey }[];

const halftoneGradients = [
  { value: "linear", name: "background.halftone.linear" },
  { value: "radial", name: "background.halftone.radial" },
  { value: "seeded", name: "background.halftone.seeded" },
] as const satisfies readonly { value: HalftoneGradientChoice; name: MessageKey }[];

export function BackgroundControls() {
  const { t } = useI18n();
  const settings = useBackgroundStore((state) => state.settings);
  const update = useBackgroundStore((state) => state.update);
  const updateOptions = useBackgroundStore((state) => state.updateOptions);
  const setVariant = useBackgroundStore((state) => state.setVariant);
  const generator = getGenerator(settings.kind);
  const variants = generator?.variants;
  const randomize = useBackgroundStore((state) => state.randomize);
  const reset = useBackgroundStore((state) => state.reset);
  useHotkey("space", randomize);
  const seedHint = t("background.seedHint", { key: "{key}" }).split("{key}");

  return (
    <>
      <Panel title={t("background.generator")}>
        <GeneratorPicker />
      </Panel>
      <Panel
        title={t("studio.pane.controls")}
        actions={
          <Button variant="ghost" size="icon" aria-label={t("background.reset")} onClick={reset}>
            <RotateCcw />
          </Button>
        }
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="bg-seed">{t("background.seed")}</Label>
          <div className="flex flex-wrap gap-2">
            <Advanced>
              <Input
                id="bg-seed"
                type="number"
                min={1}
                value={settings.seed}
                onChange={(event) => update({ seed: Math.max(1, Number(event.target.value) || 1) })}
                className="min-w-20 flex-1 font-mono tabular-nums"
              />
            </Advanced>
            <Button variant="outline" onClick={randomize} className="shrink-0" title={t("background.randomizeTitle")}>
              <Dices /> {t("background.randomize")}
            </Button>
          </div>
        </div>
        <p className="-mt-2 text-[11px] text-subtle-foreground">
          {seedHint[0]}
          <Kbd>{t("background.space")}</Kbd>
          {seedHint[1]}
        </p>
        {variants ? (
          <div className="flex flex-col gap-2">
            <Label>{t("background.look")}</Label>
            <ToggleGroup
              type="single"
              value={variantOf(settings, variants).variant}
              onValueChange={(value) => {
                const next = variants.find((item) => item.variant === value);
                if (next) setVariant(next);
              }}
              aria-label={t("background.lookLabel", { name: generator?.label ?? "" })}
              className="w-full"
            >
              {variants.map((item) => (
                <ToggleGroupItem key={item.variant} value={item.variant} className="flex-1" title={item.description}>
                  {t(`background.variant.${item.variant}.label`)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        ) : null}
        {settings.kind === "halftone" && (
          <div className="flex flex-col gap-2">
            <Label>{t("background.gradient")}</Label>
            <ToggleGroup
              type="single"
              value={settings.options?.halftoneGradient ?? "seeded"}
              onValueChange={(value) => value && updateOptions({ halftoneGradient: value as HalftoneGradientChoice })}
              aria-label={t("background.halftoneGradient")}
              className="w-full"
            >
              {halftoneGradients.map((gradient) => (
                <ToggleGroupItem key={gradient.value} value={gradient.value} className="flex-1">
                  {t(gradient.name)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        )}
        <ColorList />
        <SliderField
          label={t("background.density")}
          value={settings.density}
          min={0}
          max={100}
          onChange={(density) => update({ density })}
        />
        <SliderField
          label={t("typography.scale.title")}
          value={settings.scale}
          min={0.25}
          max={4}
          step={0.05}
          onChange={(scale) => update({ scale })}
          format={(value) => `${value.toFixed(2)}×`}
        />
        <Advanced>
          <SliderField
            label={t("background.rotation")}
            value={settings.rotation}
            min={0}
            max={360}
            onChange={(rotation) => update({ rotation })}
            format={(value) => `${value}°`}
          />
        </Advanced>
        <div className="flex flex-col gap-2">
          <Label>{t("background.canvas")}</Label>
          <Select
            value={`${settings.width}x${settings.height}`}
            onValueChange={(value) => {
              const [width, height] = value.split("x").map(Number);
              if (width && height) update({ width, height });
            }}
          >
            <SelectTrigger aria-label={t("background.canvasSize")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sizes.map((size) => (
                <SelectItem key={size.id} value={size.id}>
                  {t(size.name)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Panel>
    </>
  );
}

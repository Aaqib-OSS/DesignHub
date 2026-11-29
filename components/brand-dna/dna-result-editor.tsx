"use client";

import { Check, Plus, X } from "lucide-react";

import { useI18n } from "@/components/layout/locale-provider";
import { FontPicker } from "@/components/typography/font-picker";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { SliderField } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFontIndex } from "@/hooks/use-font-catalog";
import type { BrandDna, DnaColor, DnaImage } from "@/lib/brand-dna/types";
import { contrastRatio, oklch, parseColor } from "@/lib/color/color";
import { formatRatio } from "@/lib/color/contrast";
import type { ColorRole } from "@/types/brand";

type Props = {
  dna: BrandDna;
  onChange: (dna: BrandDna) => void;
  /** The analyzed images, so each color can show where it came from when there are several. */
  images?: DnaImage[];
};

const roles: ColorRole[] = ["primary", "secondary", "neutral"];

const surfaces = [
  { name: "white", color: oklch(1, 0, 0), css: "#ffffff" },
  { name: "black", color: oklch(0, 0, 0), css: "#000000" },
] as const;

/** WCAG contrast of a color as text on white and on black, so it is clear which colors can carry text. */
function SurfaceContrast({ hex }: { hex: string }) {
  const { t } = useI18n();
  const color = parseColor(hex);
  if (!color) return null;
  return (
    <span className="col-span-4 flex gap-3">
      {surfaces.map((surface) => {
        const ratio = contrastRatio(color, surface.color);
        const label = formatRatio(ratio);
        return (
          <span key={surface.name} className="flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
            <span
              aria-hidden
              className="flex size-3.5 items-center justify-center rounded-[3px] border text-[9px] leading-none font-semibold"
              style={{ background: surface.css, color: hex }}
            >
              A
            </span>
            <span aria-hidden>{label}</span>
            {ratio >= 4.5 && <Check aria-hidden className="size-3 text-success" />}
            <span className="sr-only">
              {t(
                ratio >= 4.5
                  ? "brandDna.contrast.pass"
                  : ratio >= 3
                    ? "brandDna.contrast.large"
                    : "brandDna.contrast.fail",
                {
                  surface: t(surface.name === "white" ? "brandDna.surface.white" : "brandDna.surface.black"),
                  ratio: label.replace(":", " to "),
                },
              )}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** Small thumbnails of the images a color came from, each with its share of that color. */
function ColorSources({ color, images }: { color: DnaColor; images: DnaImage[] }) {
  const { t } = useI18n();
  const shown = (color.sources ?? []).flatMap((source) => {
    const image = images.find((item) => item.id === source.imageId);
    return image ? [{ image, percent: Math.max(1, Math.round(source.share * 100)) }] : [];
  });
  if (shown.length === 0) return null;
  return (
    <ul aria-label={t("brandDna.sourcesFor", { hex: color.hex })} className="col-span-4 flex flex-wrap gap-x-3 gap-y-1">
      {shown.map(({ image, percent }) => (
        <li
          key={image.id}
          title={t("brandDna.sourceShare.title", { name: image.name, percent })}
          className="flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums"
        >
          {/* A blob preview of the user's own file, so next/image has nothing to optimize. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.url} alt="" className="size-5 rounded-[3px] border object-cover" />
          <span aria-hidden>{percent}%</span>
          <span className="sr-only">{t("brandDna.sourceShare.sr", { name: image.name, percent })}</span>
        </li>
      ))}
    </ul>
  );
}

export function DnaResultEditor({ dna, onChange, images = [] }: Props) {
  const { t } = useI18n();
  const { fonts } = useFontIndex();
  const set = (patch: Partial<BrandDna>) => onChange({ ...dna, ...patch });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>{t("brandDna.colors")}</Label>
        <ul className="flex flex-col gap-1.5" aria-label={t("brandDna.extracted")}>
          {dna.colors.map((color, index) => (
            <li key={index} className="grid grid-cols-[2rem_minmax(0,1fr)_auto_auto_auto] items-center gap-x-2 gap-y-1">
              <label
                className={`relative ${images.length > 1 && color.sources?.length ? "row-span-3" : "row-span-2"} size-8 shrink-0 cursor-pointer overflow-hidden rounded-md border`}
              >
                <span className="absolute inset-0" style={{ background: color.hex }} />
                <input
                  type="color"
                  aria-label={t("brandDna.colorN", { n: index + 1 })}
                  value={color.hex.toLowerCase()}
                  onChange={(event) =>
                    set({
                      colors: dna.colors.map((item, i) => (i === index ? { ...item, hex: event.target.value } : item)),
                    })
                  }
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
              </label>
              <span className="truncate font-mono text-xs uppercase">
                {color.hex}
                <span className="ml-2 text-subtle-foreground">{Math.round(color.weight * 100)}%</span>
              </span>
              <CopyButton
                value={color.hex.toUpperCase()}
                label={t("brandDna.copy", { hex: color.hex.toUpperCase() })}
                toastMessage={t("brandDna.copied", { hex: color.hex.toUpperCase() })}
                className="size-7 shrink-0"
              />
              <Select
                value={color.role}
                onValueChange={(value) =>
                  set({
                    colors: dna.colors.map((item, i) => (i === index ? { ...item, role: value as ColorRole } : item)),
                  })
                }
              >
                <SelectTrigger
                  size="sm"
                  className="w-28 capitalize"
                  aria-label={t("brandDna.colorRole", { n: index + 1 })}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role} value={role} className="capitalize">
                      {t(`brandDna.role.${role}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="ghost"
                size="icon"
                className="size-7"
                aria-label={t("brandDna.removeColor", { n: index + 1 })}
                disabled={dna.colors.length <= 2}
                onClick={() => set({ colors: dna.colors.filter((_, i) => i !== index) })}
              >
                <X />
              </Button>
              <SurfaceContrast hex={color.hex} />
              {images.length > 1 ? <ColorSources color={color} images={images} /> : null}
            </li>
          ))}
        </ul>
        <Button
          variant="outline"
          size="sm"
          disabled={dna.colors.length >= 10}
          onClick={() => set({ colors: [...dna.colors, { hex: "#94A3B8", weight: 0, role: "neutral" }] })}
        >
          <Plus /> {t("brandDna.addColor")}
        </Button>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>{t("typography.pair.picker.heading")}</Label>
        <FontPicker
          label={t("typography.pair.picker.heading")}
          value={dna.heading}
          fonts={fonts}
          onChange={(heading) => set({ heading })}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>{t("typography.pair.picker.body")}</Label>
        <FontPicker
          label={t("typography.pair.picker.body")}
          value={dna.body}
          fonts={fonts}
          onChange={(body) => set({ body })}
        />
      </div>
      <SliderField
        label={t("brandDna.radius")}
        value={dna.radius}
        min={0}
        max={32}
        onChange={(radius) => set({ radius })}
        format={(v) => `${v}px`}
      />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="dna-personality">{t("brandDna.personality")}</Label>
        <Input
          id="dna-personality"
          key={dna.personality.join("|")}
          defaultValue={dna.personality.join(", ")}
          onBlur={(event) =>
            set({
              personality: event.target.value
                .split(",")
                .map((word) => word.trim())
                .filter(Boolean)
                .slice(0, 4),
            })
          }
          className="h-8 text-sm"
        />
      </div>
    </div>
  );
}

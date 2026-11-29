"use client";

import { KeyRound, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "@/lib/toast";

import { useI18n } from "@/components/layout/locale-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AI_KEY_STORAGE_NAME,
  cleanAiKey,
  cleanBaseUrl,
  cleanModelName,
  isLocalBaseUrl,
  loadAiKey,
  OPENAI_KEY_STORAGE_NAME,
  removeAiKey,
  saveAiKey,
  type StoredAiKey,
} from "@/lib/brand-dna/ai-key";
import { AI_API_NAME, AI_MODEL, aiRequestPreview } from "@/lib/brand-dna/providers/anthropic";
import { sampleToPngBase64 } from "@/lib/brand-dna/providers/encode";
import {
  DEFAULT_OPENAI_BASE_URL,
  OPENAI_API_NAME,
  openAiRequestPreview,
} from "@/lib/brand-dna/providers/openai-compatible";
import type { DnaImage } from "@/lib/brand-dna/types";

export type AiPanelProvider = "anthropic" | "openai-compatible";

/** What differs between the two providers that bring a key: where it is kept, who answers and which fields exist. */
const PROVIDERS = {
  anthropic: { storage: AI_KEY_STORAGE_NAME, api: AI_API_NAME, host: "api.anthropic.com", endpointField: false },
  "openai-compatible": {
    storage: OPENAI_KEY_STORAGE_NAME,
    api: OPENAI_API_NAME,
    host: "",
    endpointField: true,
  },
} as const;

/**
 * The connection and the consent for an AI provider. The key is saved only in this browser's IndexedDB,
 * and the exact images, instructions, model and destination are shown before the first request is allowed.
 */
export function AiKeyPanel({
  provider,
  images,
  onChange,
}: {
  provider: AiPanelProvider;
  images: DnaImage[];
  onChange: () => void;
}) {
  const { t } = useI18n();
  const config = PROVIDERS[provider];
  const [stored, setStored] = useState<StoredAiKey | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [draftKey, setDraftKey] = useState("");
  const [draftModel, setDraftModel] = useState("");
  const [draftUrl, setDraftUrl] = useState(DEFAULT_OPENAI_BASE_URL);
  const [editModel, setEditModel] = useState("");

  useEffect(() => {
    let active = true;
    setLoaded(false);
    void loadAiKey(config.storage).then((value) => {
      if (!active) return;
      setStored(value);
      setEditModel(value?.model ?? "");
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [config.storage]);

  // Exactly what the request carries: the downscaled PNGs, the instructions, the model and the destination.
  const preview = useMemo(() => {
    if (!stored || images.length === 0) return null;
    try {
      if (provider === "anthropic") {
        return { ...aiRequestPreview(images, sampleToPngBase64, stored.model || AI_MODEL), host: config.host };
      }
      return openAiRequestPreview(images, sampleToPngBase64, stored);
    } catch {
      return null;
    }
  }, [stored, images, provider, config.host]);

  async function save() {
    const baseUrl = config.endpointField ? (cleanBaseUrl(draftUrl) ?? undefined) : undefined;
    if (config.endpointField && !baseUrl) {
      toast.error(t("brandDna.ai.endpointInvalid"), { description: t("brandDna.ai.endpointInvalidHint") });
      return;
    }
    const local = isLocalBaseUrl(baseUrl);
    const key = draftKey.trim() ? cleanAiKey(draftKey) : local ? "" : null;
    if (key === null) {
      toast.error(t("brandDna.ai.keyInvalid"), { description: t("brandDna.ai.keyInvalidHint") });
      return;
    }
    const model = draftModel.trim() ? cleanModelName(draftModel) : config.endpointField ? null : undefined;
    if (model === null) {
      toast.error(t("brandDna.ai.modelInvalid"), { description: t("brandDna.ai.modelInvalidHint") });
      return;
    }
    const value: StoredAiKey = { key, reviewed: false, ...(model ? { model } : {}), ...(baseUrl ? { baseUrl } : {}) };
    await saveAiKey(value, config.storage);
    setStored(value);
    setEditModel(value.model ?? "");
    setDraftKey("");
    toast.success(t("brandDna.ai.saved"));
  }

  async function remove() {
    await removeAiKey(config.storage);
    setStored(null);
    setEditModel("");
    toast.success(t("brandDna.ai.removed"), { description: t("brandDna.ai.removedHint") });
    onChange();
  }

  async function approve() {
    if (!stored) return;
    const value = { ...stored, reviewed: true };
    await saveAiKey(value, config.storage);
    setStored(value);
    onChange();
  }

  /** Changing the model changes what is sent, so the review starts again. */
  async function changeModel() {
    if (!stored) return;
    const model = editModel.trim() ? cleanModelName(editModel) : undefined;
    if (model === null || (config.endpointField && !model)) {
      toast.error(t("brandDna.ai.modelInvalid"), { description: t("brandDna.ai.modelInvalidHint") });
      return;
    }
    const value: StoredAiKey = { key: stored.key, reviewed: false, ...(model ? { model } : {}) };
    if (stored.baseUrl) value.baseUrl = stored.baseUrl;
    await saveAiKey(value, config.storage);
    setStored(value);
  }

  if (!loaded) return null;
  const modelChanged = (stored?.model ?? "") !== editModel.trim();
  return (
    <div className="flex flex-col gap-3 rounded-md border p-3 text-xs">
      <p className="text-muted-foreground">{t("brandDna.ai.uses", { api: config.api })}</p>
      {stored ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-medium">
              <KeyRound className="size-3.5" />
              {stored.key ? t("brandDna.ai.keySaved", { last: stored.key.slice(-4) }) : t("brandDna.ai.savedNoKey")}
            </span>
            <Button variant="outline" size="sm" onClick={() => void remove()}>
              <Trash2 /> {t("brandDna.ai.removeKey")}
            </Button>
          </div>
          <div className="flex items-end gap-2">
            <div className="flex flex-1 flex-col gap-1">
              <Label htmlFor={`ai-model-${provider}`}>{t("brandDna.ai.model")}</Label>
              <Input
                id={`ai-model-${provider}`}
                value={editModel}
                placeholder={provider === "anthropic" ? AI_MODEL : t("brandDna.ai.modelName")}
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => setEditModel(event.target.value)}
              />
            </div>
            <Button variant="outline" size="sm" disabled={!modelChanged} onClick={() => void changeModel()}>
              {t("brandDna.ai.changeModel")}
            </Button>
          </div>
          {stored.reviewed ? (
            <p className="text-muted-foreground">{t("brandDna.ai.reviewed")}</p>
          ) : (
            <div className="flex flex-col gap-2" role="group" aria-label={t("brandDna.ai.sentGroup")}>
              <p className="font-medium">{t("brandDna.ai.beforeFirst")}</p>
              {preview ? (
                <>
                  <ul className="flex flex-wrap gap-2">
                    {preview.images.map((item, index) => (
                      <li key={index} className="size-16 overflow-hidden rounded border bg-checker">
                        {/* eslint-disable-next-line @next/next/no-img-element -- the downscaled copy that is sent */}
                        <img
                          src={`data:image/png;base64,${item.base64}`}
                          alt={t("brandDna.ai.downscaled", { name: item.name })}
                          className="size-full object-contain"
                        />
                      </li>
                    ))}
                  </ul>
                  <p className="text-muted-foreground">
                    {t("brandDna.ai.requestDetails", {
                      prompt: preview.prompt,
                      model: preview.model,
                      host: preview.host,
                    })}
                  </p>
                  <Button size="sm" onClick={() => void approve()}>
                    {t("brandDna.ai.sendImages")}
                  </Button>
                </>
              ) : (
                <p className="text-muted-foreground">{t("brandDna.ai.uploadToSee")}</p>
              )}
              <p className="text-muted-foreground">{t("brandDna.ai.untilAgree")}</p>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col gap-2">
          {config.endpointField ? (
            <>
              <Label htmlFor="ai-endpoint">{t("brandDna.ai.endpoint")}</Label>
              <Input
                id="ai-endpoint"
                value={draftUrl}
                autoComplete="off"
                spellCheck={false}
                placeholder={DEFAULT_OPENAI_BASE_URL}
                onChange={(event) => setDraftUrl(event.target.value)}
              />
              <p className="text-muted-foreground">{t("brandDna.ai.localServer")}</p>
            </>
          ) : null}
          <Label htmlFor="ai-draft-model">
            {config.endpointField ? t("brandDna.ai.model") : t("brandDna.ai.modelOptional")}
          </Label>
          <Input
            id="ai-draft-model"
            value={draftModel}
            autoComplete="off"
            spellCheck={false}
            placeholder={provider === "anthropic" ? AI_MODEL : t("brandDna.ai.modelName")}
            onChange={(event) => setDraftModel(event.target.value)}
          />
          <Label htmlFor="ai-key">{t("brandDna.ai.apiKey")}</Label>
          <Input
            id="ai-key"
            type="password"
            autoComplete="off"
            spellCheck={false}
            value={draftKey}
            placeholder={t("brandDna.ai.pasteKey")}
            onChange={(event) => setDraftKey(event.target.value)}
          />
          <Button
            size="sm"
            onClick={() => void save()}
            disabled={config.endpointField ? !draftModel.trim() : !draftKey.trim()}
          >
            {t("brandDna.ai.saveKey")}
          </Button>
        </div>
      )}
    </div>
  );
}

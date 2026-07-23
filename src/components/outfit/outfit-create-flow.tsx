"use client";

import { Banana, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { analysisToAvatarParts } from "@/data/avatar-catalog";
import { mediaRepository } from "@/repositories/media.repository";
import { getOutfitAnalysisService } from "@/services/outfit-analysis.service";
import { outfitService } from "@/services/outfit.service";
import type { MediaAsset } from "@/types/diary";
import type { AvatarParts, OutfitAnalysisDraft, OutfitAnalysisResult } from "@/types/outfit";
import { localDateKey } from "@/lib/date-key";
import { OutfitAnalysisLoading } from "./outfit-analysis-loading";
import { OutfitAnalysisResult as AnalysisResultView } from "./outfit-analysis-result";
import { OutfitErrorState } from "./outfit-error-state";
import { OutfitPhotoGuide } from "./outfit-photo-guide";
import { OutfitPrivacyNotice } from "./outfit-privacy-notice";
import { OutfitUploader } from "./outfit-uploader";

const manualResult: OutfitAnalysisResult = {
  hair: { style: "high_bun", color: "brown", confidence: 1 },
  top: { type: "basic_tee", color: "ivory", fit: "regular", pattern: "solid", confidence: 1 },
  bottom: { type: "wide_pants", color: "beige", fit: "wide", pattern: "solid", confidence: 1 },
  shoes: { type: "basic_sneakers", color: "white", confidence: 1 },
  bag: null,
  season: "spring",
  styleTags: ["직접 꾸민", "데일리"],
};

type Step = "upload" | "analyzing" | "result" | "error";

export function OutfitCreateFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("upload");
  const [media, setMedia] = useState<MediaAsset | null>(null);
  const [result, setResult] = useState<OutfitAnalysisResult | null>(null);
  const [avatarParts, setAvatarParts] = useState<AvatarParts | null>(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [date, setDate] = useState(() => localDateKey());
  const [saving, setSaving] = useState(false);
  const [source, setSource] = useState<"photo-analysis" | "manual">("photo-analysis");

  useEffect(() => {
    let active = true;
    void outfitService.getAnalysisDraft().then(async (draft) => {
      if (!draft || !active) return;
      const storedMedia = await mediaRepository.getById(draft.imageMediaId);
      if (!active || !storedMedia) return;
      setMedia(storedMedia);
      setResult(draft.result);
      setAvatarParts(draft.avatarParts);
      setSource(draft.source);
      setStep("result");
    });
    return () => {
      active = false;
    };
  }, []);

  const persistResult = async (
    image: MediaAsset,
    analysis: OutfitAnalysisResult,
    parts: AvatarParts,
    nextSource = source,
  ) => {
    const draft: OutfitAnalysisDraft = {
      id: "current",
      imageMediaId: image.id,
      fileName: image.name,
      result: analysis,
      avatarParts: parts,
      source: nextSource,
      updatedAt: new Date().toISOString(),
    };
    await outfitService.saveAnalysisDraft(draft);
  };

  const analyze = async () => {
    if (!media) return;
    setStep("analyzing");
    setError("");
    try {
      const analysis = await getOutfitAnalysisService().analyze(media.blob);
      const parts = analysisToAvatarParts(analysis);
      setSource("photo-analysis");
      await persistResult(media, analysis, parts, "photo-analysis");
      setResult(analysis);
      setAvatarParts(parts);
      setEditing(false);
      setStep("result");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "코디 분석에 실패했어요.");
      setStep("error");
    }
  };

  const clearPhoto = async () => {
    if (media) await mediaRepository.remove(media.id);
    await outfitService.clearAnalysisDraft();
    setMedia(null);
    setResult(null);
    setAvatarParts(null);
    setEditing(false);
    setStep("upload");
  };

  const switchToManual = async () => {
    if (!media) return;
    const parts = analysisToAvatarParts(manualResult);
    setSource("manual");
    await persistResult(media, manualResult, parts, "manual");
    setResult(manualResult);
    setAvatarParts(parts);
    setEditing(true);
    setStep("result");
  };

  const save = async () => {
    if (!media || !result || !avatarParts) return;
    setSaving(true);
    try {
      await persistResult(media, result, avatarParts);
      const saved = await outfitService.saveNewLook(
        {
          id: "current",
          imageMediaId: media.id,
          fileName: media.name,
          result,
          avatarParts,
          source,
          updatedAt: new Date().toISOString(),
        },
        date,
      );
      router.push(`/outfit/${saved.look.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "코디를 저장하지 못했어요.");
      setSaving(false);
    }
  };

  return (
    <div className="outfit-page outfit-create-page">
      <header className="outfit-page-header">
        <span className="section-kicker">TODAY&apos;S OUTFIT</span>
        <h1>오늘 입은 옷을 보여주세요</h1>
        <p>오늘 입은 옷을 촬영하면 AI가 비슷한 아바타 코디를 찾아줘요.</p>
      </header>

      {step === "upload" && (
        <>
          <div className="outfit-upload-layout">
            <OutfitUploader
              onChange={(nextMedia) => {
                if (media && media.id !== nextMedia.id) void mediaRepository.remove(media.id);
                setMedia(nextMedia);
              }}
              onRemove={() => void clearPhoto()}
              value={media}
            />
            <OutfitPhotoGuide />
          </div>
          {media && (
            <div className="start-analysis-bar">
              <label>코디 날짜<input onChange={(event) => setDate(event.target.value)} type="date" value={date} /></label>
              <button onClick={() => void analyze()} type="button"><Sparkles /> 몽이에게 분석 맡기기 <Banana /></button>
            </div>
          )}
          <OutfitPrivacyNotice />
        </>
      )}

      {step === "analyzing" && <OutfitAnalysisLoading />}
      {step === "error" && (
        <OutfitErrorState
          message={error}
          onManual={() => void switchToManual()}
          onReselect={() => void clearPhoto()}
          onRetry={() => void analyze()}
        />
      )}
      {step === "result" && result && avatarParts && (
        <>
          <div className="result-date-row">
            <label>코디 날짜<input onChange={(event) => setDate(event.target.value)} type="date" value={date} /></label>
            <span>{saving ? "코디를 저장하고 있어요…" : "변경한 파츠는 즉시 미리보기에 반영돼요."}</span>
          </div>
          <AnalysisResultView
            avatarParts={avatarParts}
            editing={editing}
            onAvatarChange={(parts) => {
              setAvatarParts(parts);
              if (media) void persistResult(media, result, parts);
            }}
            onEdit={() => setEditing(true)}
            onReselect={() => void clearPhoto()}
            onRetry={() => void analyze()}
            onSave={() => void save()}
            result={result}
          />
          {error && <p className="field-error outfit-result-error" role="alert">{error}</p>}
          <OutfitPrivacyNotice />
        </>
      )}
    </div>
  );
}

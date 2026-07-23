"use client";

import { ArrowLeft, Banana, Save } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppDialog } from "@/components/ui/app-dialog";
import { createBlankSnapshot, diaryService } from "@/services/diary.service";
import {
  loadDraft,
  saveDraft,
  type AutosaveStatus,
} from "@/services/draft-autosave.service";
import { createHandwritingThumbnail } from "@/services/handwriting-thumbnail.service";
import { mediaRepository } from "@/repositories/media.repository";
import type { DiaryEditorSnapshot, DiaryWritingMode } from "@/types/diary";
import { localDateKey } from "@/lib/date-key";
import { getStorageErrorMessage } from "@/services/storage-error.service";
import { useSettingsStore } from "@/stores/settings-store";
import { DiaryAutosaveStatus } from "./diary-autosave-status";
import { DiaryMetadataForm } from "./diary-metadata-form";
import { TypingDiaryEditor } from "./typing-diary-editor";
import { UnsavedChangesDialog } from "./unsaved-changes-dialog";

const HandwritingDiaryEditor = dynamic(
  () => import("./handwriting-diary-editor").then((module) => module.HandwritingDiaryEditor),
  {
    ssr: false,
    loading: () => (
      <div className="diary-loading">
        <span>✏️</span><p>수기 캔버스를 준비하고 있어요…</p>
      </div>
    ),
  },
);

export function DiaryEditor({
  mode,
  diaryId,
}: {
  mode: DiaryWritingMode;
  diaryId?: string;
}) {
  const router = useRouter();
  const defaultPaper = useSettingsStore((state) => state.defaultPaper);
  const autosaveInterval = useSettingsStore((state) => state.autosaveInterval);
  const [snapshot, setSnapshot] = useState<DiaryEditorSnapshot>(() =>
    createBlankSnapshot(mode, diaryId, defaultPaper),
  );
  const [loaded, setLoaded] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<AutosaveStatus>("idle");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [recovery, setRecovery] = useState<DiaryEditorSnapshot | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const dirtyRef = useRef(false);

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      try {
        if (diaryId) {
          const existing = await diaryService.getSnapshot(diaryId);
          if (active && existing) setSnapshot(existing);
          if (active) setLoaded(true);
          return;
        }
        const draft = await loadDraft(localDateKey(), mode);
        if (!active) return;
        if (draft) setRecovery(draft.snapshot);
        setLoaded(true);
      } catch (cause) {
        if (!active) return;
        setSaveError(getStorageErrorMessage(cause));
        setLoaded(true);
      }
    };
    void initialize();
    return () => {
      active = false;
    };
  }, [diaryId, mode]);

  const updateSnapshot = useCallback((changes: Partial<DiaryEditorSnapshot>) => {
    dirtyRef.current = true;
    setAutosaveStatus("idle");
    setSnapshot((current) => ({ ...current, ...changes }));
  }, []);

  useEffect(() => {
    if (!loaded || !dirtyRef.current) return;
    const timeout = window.setTimeout(() => {
      setAutosaveStatus("saving");
      void saveDraft(snapshot)
        .then(() => setAutosaveStatus("saved"))
        .catch((cause) => {
          console.error("Diary autosave failed", cause);
          setAutosaveStatus("error");
        });
    }, autosaveInterval);
    return () => window.clearTimeout(timeout);
  }, [autosaveInterval, loaded, snapshot]);

  useEffect(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, []);

  const publish = async () => {
    setSaving(true);
    setSaveError("");
    try {
      let thumbnailMediaId: string | null = null;
      if (snapshot.writingMode === "handwriting" && snapshot.handwritingDocument) {
        const firstPage = snapshot.handwritingDocument.pages[0];
        if (firstPage) {
          const thumbnail = await createHandwritingThumbnail(firstPage);
          await mediaRepository.save(thumbnail);
          thumbnailMediaId = thumbnail.id;
        }
      }
      const diary = await diaryService.publish(snapshot, thumbnailMediaId);
      dirtyRef.current = false;
      router.push(`/diary/${diary.id}`);
    } catch (cause) {
      setSaveError(getStorageErrorMessage(cause));
      setSaving(false);
    }
  };

  if (!loaded) {
    return <div className="diary-loading"><span>🍌</span><p>작성 공간을 준비하고 있어요…</p></div>;
  }

  return (
    <div className="diary-page editor-page">
      <header className="editor-header">
        <button
          aria-label="일기 목록으로 돌아가기"
          className="editor-back"
          onClick={() => (dirtyRef.current ? setLeaveOpen(true) : router.push("/diary"))}
          type="button"
        >
          <ArrowLeft />
        </button>
        <div>
          <span className="section-kicker">
            {mode === "typing" ? "TYPING DIARY" : "HANDWRITING DIARY"}
          </span>
          <h1>{diaryId ? "일기 수정하기" : mode === "typing" ? "타이핑으로 쓰기" : "손으로 쓰기"}</h1>
        </div>
        <div className="editor-save-area">
          <DiaryAutosaveStatus status={autosaveStatus} />
          <button className="editor-save-button" disabled={saving} onClick={() => void publish()} type="button">
            <Save /> {saving ? "저장 중…" : "최종 저장"}
          </button>
        </div>
      </header>
      {saveError && <p className="editor-notice error" role="alert">{saveError}</p>}
      <div className="editor-layout">
        <div className="editor-main-column">
          {mode === "typing" && snapshot.typedDocument ? (
            <TypingDiaryEditor
              documentValue={snapshot.typedDocument}
              onDocumentChange={(typedDocument) => updateSnapshot({ typedDocument })}
              onTitleChange={(title) => updateSnapshot({ title })}
              title={snapshot.title}
            />
          ) : snapshot.handwritingDocument ? (
            <HandwritingDiaryEditor
              documentValue={snapshot.handwritingDocument}
              onDocumentChange={(handwritingDocument) => updateSnapshot({ handwritingDocument })}
              onTitleChange={(title) => updateSnapshot({ title })}
              title={snapshot.title}
            />
          ) : null}
        </div>
        <DiaryMetadataForm onChange={updateSnapshot} snapshot={snapshot} />
      </div>
      <footer className="reward-hint">
        <Banana aria-hidden="true" />
        처음 최종 저장하면 바나나 5개를 받아요. 수정할 때는 중복 지급되지 않아요.
      </footer>

      <AppDialog onClose={() => setRecovery(null)} open={Boolean(recovery)} title="임시저장한 일기가 있어요">
        <p>이 날짜에 작성하던 내용을 발견했어요. 이어서 작성할까요?</p>
        <div className="dialog-actions">
          <button onClick={() => setRecovery(null)} type="button">새로 작성</button>
          <button
            className="primary"
            onClick={() => {
              if (recovery) setSnapshot(recovery);
              dirtyRef.current = true;
              setRecovery(null);
            }}
            type="button"
          >
            이어서 작성
          </button>
        </div>
      </AppDialog>
      <UnsavedChangesDialog
        onLeave={() => router.push("/diary")}
        onStay={() => setLeaveOpen(false)}
        open={leaveOpen}
      />
    </div>
  );
}

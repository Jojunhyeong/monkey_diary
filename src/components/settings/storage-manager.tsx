"use client";

import { Database, ImageOff, RotateCcw, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { AppDialog } from "@/components/ui/app-dialog";
import {
  clearAllLocalData,
  clearAppCaches,
  clearUnusedDrafts,
  deleteOriginalOutfitPhotos,
  getStorageSummary,
  type StorageSummary,
} from "@/services/storage-management.service";
import { getStorageErrorMessage } from "@/services/storage-error.service";
import { ONBOARDING_STORAGE_KEY } from "@/services/onboarding.service";
import { SETTINGS_STORAGE_KEY } from "@/stores/settings-store";

function formatBytes(bytes: number | null) {
  if (bytes === null) return "확인 불가";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

export function StorageManager() {
  const [summary, setSummary] = useState<StorageSummary | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");

  const refresh = useCallback(async () => {
    try {
      setSummary(await getStorageSummary());
    } catch (cause) {
      setError(getStorageErrorMessage(cause));
    }
  }, []);

  useEffect(() => {
    let active = true;
    void getStorageSummary()
      .then((value) => {
        if (active) setSummary(value);
      })
      .catch((cause) => {
        if (active) setError(getStorageErrorMessage(cause));
      });
    return () => {
      active = false;
    };
  }, []);

  const runCleanup = async (action: () => Promise<number>, success: (count: number) => string) => {
    setError("");
    try {
      const count = await action();
      setMessage(success(count));
      await refresh();
    } catch (cause) {
      setError(getStorageErrorMessage(cause));
    }
  };

  return (
    <section className="settings-card" aria-labelledby="storage-title">
      <div className="settings-card-heading">
        <div><span className="section-kicker">STORAGE</span><h2 id="storage-title">저장 공간 관리</h2></div>
        <Database aria-hidden="true" />
      </div>
      {summary ? (
        <>
          <dl className="storage-summary">
            <div><dt>일기</dt><dd>{summary.diaryCount}개</dd></div>
            <div><dt>수기 페이지</dt><dd>{summary.handwritingPageCount}장</dd></div>
            <div><dt>저장 사진</dt><dd>{summary.photoCount}장</dd></div>
            <div><dt>앱 데이터 추정</dt><dd>{formatBytes(summary.appDataBytes)}</dd></div>
            <div><dt>브라우저 전체 사용량</dt><dd>{formatBytes(summary.browserUsageBytes)}</dd></div>
            <div><dt>가장 큰 항목</dt><dd>{summary.largestCategory}</dd></div>
          </dl>
          {summary.browserQuotaBytes && (
            <p className="storage-quota">
              브라우저 할당량 약 {formatBytes(summary.browserQuotaBytes)} · 브라우저 정책에 따라 달라질 수 있어요.
            </p>
          )}
        </>
      ) : <p>저장 공간을 계산하고 있어요…</p>}
      <div className="cleanup-list">
        <button onClick={() => void runCleanup(deleteOriginalOutfitPhotos, (count) => `원본 코디 사진 ${count}장을 정리했어요.`)} type="button">
          <ImageOff aria-hidden="true" /><span><strong>원본 코디 사진 삭제</strong><small>아바타와 분석 결과는 유지돼요.</small></span>
        </button>
        <button onClick={() => void runCleanup(clearUnusedDrafts, (count) => `임시저장 ${count}개를 정리했어요.`)} type="button">
          <RotateCcw aria-hidden="true" /><span><strong>사용하지 않는 임시저장 삭제</strong><small>작성 중이던 복구 데이터도 함께 지워져요.</small></span>
        </button>
        <button onClick={() => void runCleanup(clearAppCaches, (count) => `오래된 앱 캐시 ${count}개를 정리했어요.`)} type="button">
          <Trash2 aria-hidden="true" /><span><strong>오래된 캐시 정리</strong><small>다음 온라인 접속 때 화면 파일을 다시 받아요.</small></span>
        </button>
        <button className="danger" onClick={() => setDeleteOpen(true)} type="button">
          <Trash2 aria-hidden="true" /><span><strong>전체 데이터 삭제</strong><small>복구할 수 없으니 먼저 백업해 주세요.</small></span>
        </button>
      </div>
      {message && <p className="settings-message" role="status">{message}</p>}
      {error && <p className="settings-message error" role="alert">{error}</p>}
      <AppDialog onClose={() => { setDeleteOpen(false); setConfirmation(""); }} open={deleteOpen} title="정말 모든 기록을 삭제할까요?">
        <p>일기, 손글씨, 사진, 코디, 재화, 몽이와 설정이 이 기기에서 영구 삭제돼요.</p>
        <label className="delete-confirmation">
          계속하려면 <strong>모두 삭제</strong>를 직접 입력해 주세요.
          <input autoComplete="off" onChange={(event) => setConfirmation(event.target.value)} value={confirmation} />
        </label>
        <div className="dialog-actions">
          <button onClick={() => { setDeleteOpen(false); setConfirmation(""); }} type="button">취소</button>
          <button
            className="danger"
            disabled={confirmation !== "모두 삭제"}
            onClick={() => {
              void clearAllLocalData().then(async () => {
                window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
                window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
                await clearAppCaches();
                window.location.reload();
              }).catch((cause) => setError(getStorageErrorMessage(cause)));
            }}
            type="button"
          >
            영구 삭제
          </button>
        </div>
      </AppDialog>
    </section>
  );
}

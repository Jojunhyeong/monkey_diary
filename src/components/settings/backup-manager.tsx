"use client";

import { Download, FileCheck2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import {
  createBackupArchive,
  downloadBackup,
  parseBackupFile,
  restoreBackup,
  type BackupArchive,
  type RestoreMode,
} from "@/services/backup.service";
import { getStorageErrorMessage } from "@/services/storage-error.service";

export function BackupManager() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [archive, setArchive] = useState<BackupArchive | null>(null);
  const [mode, setMode] = useState<RestoreMode>("merge");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const backup = async () => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      downloadBackup(await createBackupArchive());
      setMessage("백업 파일을 만들었어요. 파일 앱이나 안전한 저장소에 보관해 주세요.");
    } catch (cause) {
      setError(getStorageErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  const selectFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      setArchive(await parseBackupFile(file));
    } catch (cause) {
      setArchive(null);
      setError(getStorageErrorMessage(cause));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const restore = async () => {
    if (!archive) return;
    setBusy(true);
    setError("");
    try {
      if (mode === "replace") {
        const safetyBackup = await createBackupArchive();
        downloadBackup(safetyBackup, "monkey-diary-safety-backup");
      }
      await restoreBackup(archive, mode);
      setMessage(
        mode === "replace"
          ? "안전 백업을 내려받고 전체 데이터를 교체했어요. 새로고침하면 복원된 설정도 적용돼요."
          : "기존 기록과 백업 기록을 병합했어요. 같은 ID의 기록은 백업 내용으로 갱신됐어요.",
      );
      setArchive(null);
    } catch (cause) {
      setError(getStorageErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="settings-card" aria-labelledby="backup-title">
      <div className="settings-card-heading">
        <div><span className="section-kicker">BACKUP</span><h2 id="backup-title">백업과 복원</h2></div>
        <FileCheck2 aria-hidden="true" />
      </div>
      <p className="settings-description">
        일기, 손글씨 stroke, 코디, 사진, 바나나, 몽이와 설정을 하나의 버전형 JSON 파일로 보관해요.
      </p>
      <div className="settings-action-row">
        <button disabled={busy} onClick={() => void backup()} type="button">
          <Download aria-hidden="true" /> {busy ? "처리 중…" : "백업 파일 만들기"}
        </button>
        <button disabled={busy} onClick={() => inputRef.current?.click()} type="button">
          <Upload aria-hidden="true" /> 복원 파일 선택
        </button>
        <input
          accept="application/json,.json"
          className="sr-only"
          onChange={(event) => void selectFile(event.target.files?.[0])}
          ref={inputRef}
          type="file"
        />
      </div>
      {archive && (
        <div className="restore-preview">
          <strong>복원 미리보기</strong>
          <dl>
            <div><dt>내보낸 날짜</dt><dd>{new Date(archive.exportedAt).toLocaleString("ko-KR")}</dd></div>
            <div><dt>앱 / 스키마</dt><dd>{archive.appVersion} / v{archive.schemaVersion}</dd></div>
            <div><dt>기록</dt><dd>{archive.metadata.recordCount.toLocaleString()}개</dd></div>
            <div><dt>사진</dt><dd>{archive.metadata.mediaCount.toLocaleString()}개</dd></div>
          </dl>
          <fieldset>
            <legend>복원 방식</legend>
            <label>
              <input checked={mode === "merge"} onChange={() => setMode("merge")} type="radio" />
              병합 <small>같은 ID만 백업 내용으로 갱신</small>
            </label>
            <label>
              <input checked={mode === "replace"} onChange={() => setMode("replace")} type="radio" />
              전체 교체 <small>먼저 현재 데이터 안전 백업 다운로드</small>
            </label>
          </fieldset>
          <div className="restore-actions">
            <button onClick={() => setArchive(null)} type="button">취소</button>
            <button className="primary" disabled={busy} onClick={() => void restore()} type="button">
              {mode === "replace" ? "안전 백업 후 교체" : "기존 데이터와 병합"}
            </button>
          </div>
        </div>
      )}
      {message && <p className="settings-message" role="status">{message}</p>}
      {error && <p className="settings-message error" role="alert">{error}</p>}
    </section>
  );
}


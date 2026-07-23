"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { appDb } from "@/db/app-db";

export function DatabaseHealthBanner() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    void appDb
      .open()
      .then(() => {
        if (active) setFailed(false);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!failed) return null;
  return (
    <div className="database-error-banner" role="alert">
      <AlertTriangle aria-hidden="true" size={18} />
      <span>기기 저장소를 열지 못했어요. 비공개 모드나 브라우저 저장 권한을 확인해 주세요.</span>
      <button onClick={() => window.location.reload()} type="button">
        <RefreshCw aria-hidden="true" size={15} /> 다시 시도
      </button>
    </div>
  );
}


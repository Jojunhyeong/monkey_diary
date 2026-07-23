"use client";

import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Monkey Diary page error", error);
  }, [error]);

  return (
    <main className="error-boundary">
      <AlertTriangle aria-hidden="true" />
      <p className="section-kicker">RECOVERY</p>
      <h1>화면을 불러오다 문제가 생겼어요</h1>
      <p>기기에 저장된 기록은 그대로예요. 다시 시도하거나 홈으로 돌아가 주세요.</p>
      {error.digest && <small>오류 코드: {error.digest}</small>}
      <div>
        <button onClick={reset} type="button"><RefreshCw aria-hidden="true" /> 다시 시도</button>
        <Link href="/"><Home aria-hidden="true" /> 홈으로</Link>
      </div>
    </main>
  );
}


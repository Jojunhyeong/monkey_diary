"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ko">
      <body>
        <main className="error-boundary">
          <h1>원숭이 다이어리를 시작하지 못했어요</h1>
          <p>브라우저를 새로고침하거나 잠시 후 다시 시도해 주세요.</p>
          <button onClick={reset} type="button">다시 시도</button>
        </main>
      </body>
    </html>
  );
}


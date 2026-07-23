import Link from "next/link";

export default function NotFound() {
  return (
    <main className="error-boundary">
      <span aria-hidden="true">🍌</span>
      <h1>이 기록을 찾지 못했어요</h1>
      <p>삭제되었거나 주소가 달라졌을 수 있어요.</p>
      <Link href="/">홈으로 돌아가기</Link>
    </main>
  );
}


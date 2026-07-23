import { BananaBalance } from "./banana-balance";

export function PageHeader() {
  return (
    <header className="page-header">
      <div>
        <p className="eyebrow">2026년 7월 24일 금요일</p>
        <h1>
          오늘 하루는 어땠어?
          <span aria-hidden="true"> ☀️</span>
        </h1>
        <p>몽이가 네 이야기를 기다리고 있어. 오늘의 너를 천천히 남겨봐.</p>
      </div>
      <div className="mobile-balance">
        <BananaBalance />
      </div>
    </header>
  );
}

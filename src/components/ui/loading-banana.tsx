export function LoadingBanana() {
  return (
    <div className="loading-banana" role="status">
      <span aria-hidden="true">🍌</span>
      <span className="sr-only">불러오는 중</span>
    </div>
  );
}

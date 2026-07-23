export function getStorageErrorMessage(cause: unknown) {
  if (
    cause instanceof DOMException &&
    (cause.name === "QuotaExceededError" || cause.name === "NS_ERROR_DOM_QUOTA_REACHED")
  ) {
    return "기기 저장 공간이 부족해요. 설정에서 원본 사진이나 임시저장을 정리한 뒤 다시 시도해 주세요.";
  }
  if (cause instanceof Error && cause.message) return cause.message;
  return "기기에 저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
}


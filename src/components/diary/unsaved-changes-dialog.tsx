"use client";

import { AppDialog } from "@/components/ui/app-dialog";

export function UnsavedChangesDialog({
  open,
  onStay,
  onLeave,
}: {
  open: boolean;
  onStay: () => void;
  onLeave: () => void;
}) {
  return (
    <AppDialog onClose={onStay} open={open} title="작성 중인 내용이 있어요">
      <p>임시저장은 되어 있지만, 최종 저장하지 않고 나가시겠어요?</p>
      <div className="dialog-actions">
        <button onClick={onStay} type="button">계속 작성</button>
        <button className="danger" onClick={onLeave} type="button">나가기</button>
      </div>
    </AppDialog>
  );
}

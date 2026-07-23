"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

interface AppDialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export function AppDialog({ open, title, children, onClose }: AppDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={dialogRef} className="app-dialog" onClose={onClose}>
      <div className="dialog-heading">
        <h2>{title}</h2>
        <button aria-label="닫기" className="icon-button" onClick={onClose} type="button">
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

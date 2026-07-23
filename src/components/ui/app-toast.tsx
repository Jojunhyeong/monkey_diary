import type { ReactNode } from "react";

export function AppToast({ children }: { children: ReactNode }) {
  return (
    <div className="app-toast" role="status">
      {children}
    </div>
  );
}

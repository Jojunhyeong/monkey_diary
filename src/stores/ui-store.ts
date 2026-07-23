import { create } from "zustand";

interface UiState {
  installDismissed: boolean;
  dismissInstall: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  installDismissed: false,
  dismissInstall: () => set({ installDismissed: true }),
}));

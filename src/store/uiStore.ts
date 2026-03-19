import { create } from "zustand";
import { base } from "wagmi/chains";

export type TabId = "jar" | "deposit" | "redeem" | "ai";

interface UiState {
  selectedChainId: number;
  activeTab: TabId;
  isJarDetailOpen: boolean;
  jarAnimationTriggerCount: number;
  setChainId: (chainId: number) => void;
  setActiveTab: (tab: TabId) => void;
  openJarDetail: () => void;
  closeJarDetail: () => void;
  triggerJarAnimation: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  selectedChainId: base.id,
  activeTab: "jar",
  isJarDetailOpen: false,
  jarAnimationTriggerCount: 0,
  setChainId: (selectedChainId) => set({ selectedChainId }),
  setActiveTab: (activeTab) => set({ activeTab }),
  openJarDetail: () => set({ isJarDetailOpen: true }),
  closeJarDetail: () => set({ isJarDetailOpen: false }),
  triggerJarAnimation: () =>
    set((state) => ({
      jarAnimationTriggerCount: state.jarAnimationTriggerCount + 1
    }))
}));


import { create } from "zustand";
import type { PortfolioState } from "../types/portfolio.types";
import type { VaultId, VaultPosition } from "../types/vault.types";

interface PortfolioStore extends PortfolioState {
  setPositions: (positions: Record<VaultId, VaultPosition | null>) => void;
  setTotals: (totals: PortfolioState["totals"]) => void;
}

const emptyTotals = {
  totalDepositedUSD: 0,
  currentValueUSD: 0,
  yieldEarnedUSD: 0,
  overallAPY: 0
};

export const usePortfolioStore = create<PortfolioStore>((set) => ({
  positions: {
    yoUSD: null,
    yoETH: null,
    yoBTC: null,
    yoEUR: null,
    yoGOLD: null
  },
  totals: emptyTotals,
  isLoading: true,
  lastUpdated: null,
  setPositions: (positions) => set({ positions }),
  setTotals: (totals) =>
    set({
      totals,
      isLoading: false,
      lastUpdated: Date.now()
    })
}));


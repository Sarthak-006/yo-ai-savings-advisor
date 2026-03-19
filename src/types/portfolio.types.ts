import type { VaultId, VaultPosition } from "./vault.types";

export interface PortfolioTotals {
  totalDepositedUSD: number;
  currentValueUSD: number;
  yieldEarnedUSD: number;
  overallAPY: number;
}

export interface PortfolioState {
  positions: Record<VaultId, VaultPosition | null>;
  totals: PortfolioTotals;
  isLoading: boolean;
  lastUpdated: number | null;
}


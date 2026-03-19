import { useMemo } from "react";
import { useAccount } from "wagmi";
import type { Address } from "viem";
import {
  useUserPosition,
  useVaultState,
  type VaultId as YoVaultId
} from "@yo-protocol/react";
import type { VaultId, VaultPosition } from "../types/vault.types";
import type { PortfolioTotals } from "../types/portfolio.types";
import { formatUSD } from "../lib/formatters";

const ALL_VAULTS: VaultId[] = ["yoUSD", "yoETH", "yoBTC", "yoEUR", "yoGOLD"];

function toYoVaultId(id: VaultId): YoVaultId {
  return id as YoVaultId;
}

export function usePortfolio() {
  const { address } = useAccount();
  const enabled = !!address;

  const userPositionHooks = ALL_VAULTS.map((vaultId) =>
    useUserPosition(toYoVaultId(vaultId), address as Address, {
      enabled
    })
  );

  const vaultStateHooks = ALL_VAULTS.map((vaultId) =>
    useVaultState(toYoVaultId(vaultId), {
      enabled
    })
  );

  const { positions, totals, isLoading, hasError } = useMemo(() => {
    if (!enabled) {
      const emptyTotals: PortfolioTotals = {
        totalDepositedUSD: 0,
        currentValueUSD: 0,
        yieldEarnedUSD: 0,
        overallAPY: 0
      };
      const emptyPositions: Record<VaultId, VaultPosition | null> = {
        yoUSD: null,
        yoETH: null,
        yoBTC: null,
        yoEUR: null,
        yoGOLD: null
      };
      return {
        positions: emptyPositions,
        totals: emptyTotals,
        isLoading: false,
        hasError: false
      };
    }

    const anyLoading =
      userPositionHooks.some((h) => h.isLoading) ||
      vaultStateHooks.some((h) => h.isLoading);
    const anyError =
      userPositionHooks.some((h: any) => !!h.error) ||
      vaultStateHooks.some((h: any) => !!h.error);

    const nextPositions: Record<VaultId, VaultPosition | null> = {
      yoUSD: null,
      yoETH: null,
      yoBTC: null,
      yoEUR: null,
      yoGOLD: null
    };

    let totalCurrentValueUSD = 0;
    let totalDepositedUSD = 0;

    ALL_VAULTS.forEach((vaultId, index) => {
      const userHook = userPositionHooks[index];
      const stateHook = vaultStateHooks[index];

      const position = userHook.position;
      const vaultState = stateHook.vaultState;

      if (!position || !vaultState) return;

      const {
        shares,
        assets,
        depositedAssets
      }: {
        shares: bigint;
        assets: bigint;
        depositedAssets?: bigint;
      } = position as any;

      const {
        symbol,
        underlyingSymbol,
        decimals,
        chainId
      }: {
        symbol: string;
        underlyingSymbol: string;
        decimals: number;
        chainId: number;
      } = vaultState as any;

      const divisor = 10 ** decimals;
      const currentUSD = Number(assets) / divisor;
      const depositedUSD = depositedAssets ? Number(depositedAssets) / divisor : 0;

      totalCurrentValueUSD += currentUSD;
      totalDepositedUSD += depositedUSD;

      nextPositions[vaultId] = {
        vaultId,
        chainId,
        symbol,
        underlyingSymbol,
        decimals,
        balanceShares: shares,
        balanceAssets: assets,
        depositedAssets: depositedAssets ?? 0n
      };
    });

    const yieldEarnedUSD = Math.max(
      0,
      totalCurrentValueUSD - totalDepositedUSD
    );
    const overallAPY =
      totalDepositedUSD > 0
        ? (yieldEarnedUSD / totalDepositedUSD) * 100
        : 0;

    const nextTotals: PortfolioTotals = {
      totalDepositedUSD: totalDepositedUSD,
      currentValueUSD: totalCurrentValueUSD,
      yieldEarnedUSD,
      overallAPY
    };

    return {
      positions: nextPositions,
      totals: nextTotals,
      isLoading: anyLoading,
      hasError: anyError
    };
  }, [enabled, userPositionHooks, vaultStateHooks]);

  const displayTotal = formatUSD(totals.currentValueUSD);

  return {
    address,
    positions,
    totals,
    displayTotal,
    isLoading,
    hasError,
    vaultIds: ALL_VAULTS
  };
}


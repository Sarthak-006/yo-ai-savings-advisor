import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import type { Address } from "viem";
import {
  usePreviewRedeem,
  useRedeem,
  type VaultId as YoVaultId
} from "@yo-protocol/react";
import { usePortfolio } from "../hooks/usePortfolio";
import { formatUSD, formatPercent } from "../lib/formatters";
import type { VaultPosition } from "../types/vault.types";
import {
  TxStatusModal,
  type TxStep
} from "../components/TxStatusModal/TxStatusModal";
import { useVaultHistory } from "@yo-protocol/react";
import { VAULT_CONFIG } from "../lib/vaultConfig";
import { mapErrorMessage } from "../lib/errorMessages";
import { WaveButton } from "../components/PixelWave/WaveButton";
import { RiskBadge } from "../components/RiskBadge/RiskBadge";

function VaultRedeemCard({ position }: { position: VaultPosition }) {
  const { address, chainId } = useAccount();
  const [percent, setPercent] = useState(0);
  const [sharesInput, setSharesInput] = useState("");

  const maxShares = position.balanceShares;
  const parsedShares =
    sharesInput.trim().length > 0 ? BigInt(sharesInput) : (maxShares * BigInt(percent)) / BigInt(100);

  const { assets, isLoading: previewLoading } = usePreviewRedeem(
    position.vaultId as YoVaultId,
    parsedShares
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<TxStep>("idle");
  const [modalHash, setModalHash] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const {
    redeem,
    step,
    hash,
    error
  } = useRedeem({
    vault: position.vaultId as YoVaultId,
    onSubmitted: (h) => {
      setModalHash(h);
      setModalStep("waiting");
    },
    onConfirmed: (h) => {
      setModalHash(h);
      setModalStep("success");
    },
    onError: (err) => {
      setModalError(mapErrorMessage(err.message ?? "Redeem failed"));
      setModalStep("error");
    }
  });

  const canRedeem =
    !!address &&
    maxShares > 0n &&
    parsedShares > 0n &&
    parsedShares <= maxShares;

  const handleRedeem = async () => {
    if (!canRedeem) return;
    try {
      await redeem(parsedShares);
    } catch (e: any) {
      setModalError(mapErrorMessage(e?.message ?? "Redeem failed"));
      setModalStep("error");
    }
  };

  useEffect(() => {
    if (step && step !== "idle") {
      setModalOpen(true);
      setModalStep(step as TxStep);
    }
  }, [step]);

  useEffect(() => {
    if (error) {
      setModalError(mapErrorMessage(error.message ?? "Redeem failed"));
      setModalOpen(true);
      setModalStep("error");
    }
  }, [error]);

  const divisor = 10 ** position.decimals;
  const balanceAssetsNumber = Number(position.balanceAssets) / divisor;
  const assetsToReceive = assets ? Number(assets) / divisor : 0;
  const remainingAssetsNumber =
    parsedShares > 0n && parsedShares <= maxShares
      ? Number(maxShares - parsedShares) / divisor
      : balanceAssetsNumber;

  const { history } = useVaultHistory(position.vaultId as YoVaultId, {
    limit: 30
  } as any);

  const recentYieldPoint = Array.isArray(history)
    ? history[history.length - 1]
    : null;

  return (
    <div className="rounded-2xl border border-yo-border bg-yo-surface px-4 py-3 space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">
            {VAULT_CONFIG[position.vaultId].displayName}
          </p>
          <RiskBadge
            percentile={{
              yoUSD: 20,
              yoETH: 55,
              yoBTC: 48,
              yoEUR: 30,
              yoGOLD: 65
            }[position.vaultId]}
          />
          <p className="text-xs text-zinc-500">
            Balance:{" "}
            <span className="font-mono">
              {balanceAssetsNumber.toFixed(4)} {position.underlyingSymbol}
            </span>
          </p>
        </div>
        <button
          type="button"
          className="rounded-full border border-yo-border px-3 py-1 text-xs text-zinc-300 hover:bg-zinc-900"
          onClick={() => {
            setPercent(100);
            setSharesInput("");
          }}
        >
          MAX
        </button>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-zinc-400">
          Redeem amount (% of position)
        </label>
        <input
          type="range"
          min={0}
          max={100}
          value={percent}
          onChange={(e) => {
            setPercent(Number(e.target.value));
            setSharesInput("");
          }}
          className="w-full"
        />
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span>{percent}%</span>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-medium text-zinc-400">
          Or enter shares
        </label>
        <input
          type="number"
          min={0}
          className="w-full rounded-xl border border-yo-border bg-black/20 px-3 py-2 text-sm outline-none focus:border-yo-green"
          value={sharesInput}
          onChange={(e) => setSharesInput(e.target.value)}
          placeholder={maxShares.toString()}
        />
      </div>

      <div className="text-xs text-zinc-400 space-y-1">
        <p>
          You will receive:{" "}
          <span className="font-mono text-zinc-100">
            {previewLoading ? "…" : assetsToReceive.toFixed(4)}{" "}
            {position.underlyingSymbol}
          </span>
        </p>
        <p>
          Remaining in vault:{" "}
          <span className="font-mono text-zinc-100">
            {remainingAssetsNumber.toFixed(4)} {position.underlyingSymbol}
          </span>
        </p>
      </div>

      <div className="flex justify-end">
        <WaveButton
          type="button"
          disabled={!canRedeem}
          onClick={handleRedeem}
          className="bg-yo-green text-black disabled:opacity-40"
        >
          {address ? "Redeem (may be instant or queued)" : "Connect wallet first"}
        </WaveButton>
      </div>

      <TxStatusModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Redeem from ${position.vaultId}`}
        step={modalStep}
        amountUSD={undefined}
        chainId={chainId ?? null}
        hash={hash ?? modalHash}
        approveHash={null}
        errorMessage={modalError}
      />
      {recentYieldPoint && (
        <div className="mt-2 border-t border-yo-border/60 pt-2 text-[11px] text-zinc-500">
          <p>
            Recent yield change:{" "}
            <span className="font-mono text-zinc-300">
              {recentYieldPoint.apy != null
                ? `${recentYieldPoint.apy.toFixed(2)}% APY`
                : "—"}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

export default function RedeemTab() {
  const { totals, positions, hasError } = usePortfolio();
  const yieldDisplay = formatUSD(totals.yieldEarnedUSD);
  const apyDisplay = formatPercent(totals.overallAPY);

  const activePositions = Object.values(positions).filter(
    (p): p is VaultPosition => !!p && p.balanceShares > 0n
  );

  return (
    <div className="space-y-6">
      <section className="bg-yo-surface border border-yo-border rounded-2xl p-6 space-y-2">
        <p className="text-sm text-zinc-400">Yield earned</p>
        <p className="text-3xl md:text-4xl font-mono text-yo-amber">
          {yieldDisplay} earned
        </p>
        <p className="text-xs text-zinc-500">
          Effective portfolio APY (approximate): {apyDisplay}
        </p>
        {hasError && (
          <p className="text-xs text-amber-300">
            Some vault data may be stale due to temporary network issues.
          </p>
        )}
      </section>
      <section className="bg-yo-surface border border-yo-border rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-semibold">Positions</h2>
        {activePositions.length === 0 ? (
          <p className="text-xs text-zinc-500">
            You do not have any active YO vault positions yet. After depositing,
            your positions will appear here for partial or full redemption.
          </p>
        ) : (
          <div className="space-y-3">
            {activePositions.map((p) => (
              <VaultRedeemCard key={p.vaultId} position={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}


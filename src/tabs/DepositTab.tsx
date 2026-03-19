import { useEffect, useState } from "react";
import { useAccount, useBalance, useSwitchChain } from "wagmi";
import { parseUnits, type Address } from "viem";
import {
  usePreviewDeposit,
  useDeposit,
  type VaultId as YoVaultId
} from "@yo-protocol/react";
import { WaveButton } from "../components/PixelWave/WaveButton";
import {
  TxStatusModal,
  type TxStep
} from "../components/TxStatusModal/TxStatusModal";
import { formatPercent, formatUSD } from "../lib/formatters";
import { VAULT_CONFIG } from "../lib/vaultConfig";
import type { VaultId } from "../types/vault.types";
import { mapErrorMessage } from "../lib/errorMessages";
import { RiskBadge } from "../components/RiskBadge/RiskBadge";
import { useUiStore } from "../store/uiStore";

const ALL_VAULT_IDS: VaultId[] = ["yoUSD", "yoETH", "yoBTC", "yoEUR", "yoGOLD"];
const DEFAULT_VAULT_ID: VaultId = "yoUSD";
export default function DepositTab() {
  const { address, chainId } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const triggerJarAnimation = useUiStore((s) => s.triggerJarAnimation);
  const [selectedVaultId, setSelectedVaultId] =
    useState<VaultId>(DEFAULT_VAULT_ID);
  const [amountInput, setAmountInput] = useState<string>("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<TxStep>("idle");
  const [modalHash, setModalHash] = useState<string | null>(null);
  const [modalApproveHash, setModalApproveHash] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const meta = VAULT_CONFIG[selectedVaultId];
  const requiredChainId = meta.preferredChain;
  const depositToken = meta.depositTokens[requiredChainId];

  const { data: usdcBalance } = useBalance({
    address,
    token: depositToken,
    chainId: requiredChainId,
    query: { enabled: !!address && !!depositToken }
  });

  const parsedAmount = Number(amountInput || "0");
  const amountAsBigInt =
    parsedAmount > 0
      ? parseUnits(amountInput || "0", meta.decimals)
      : 0n;

  const { shares, isLoading: previewLoading } = usePreviewDeposit(
    selectedVaultId as YoVaultId,
    amountAsBigInt
  );

  const {
    deposit,
    step,
    hash,
    approveHash,
    error
  } = useDeposit({
    vault: selectedVaultId as YoVaultId,
    slippageBps: 50,
    onSubmitted: (h) => {
      setModalHash(h);
      setModalStep("waiting");
    },
    onConfirmed: (h) => {
      setModalHash(h);
      setModalStep("success");
      triggerJarAnimation();
    },
    onError: (err) => {
      setModalError(mapErrorMessage(err.message ?? "Transaction failed"));
      setModalStep("error");
    }
  });

  const walletOnRequiredChain = !!chainId && chainId === requiredChainId;

  // Basic prerequisites to even attempt a deposit.
  const hasDepositPrereqs =
    !!address && parsedAmount > 0 && !!depositToken && amountAsBigInt > 0n;

  const handleDeposit = async () => {
    if (!address) return;

    // If wallet is on the wrong chain, prompt a network switch instead of trying to deposit.
    if (!walletOnRequiredChain && switchChainAsync) {
      try {
        await switchChainAsync({ chainId: requiredChainId });
      } catch {
        // ignore; RainbowKit will show its own error/toast if needed
      }
      return;
    }

    if (!hasDepositPrereqs || !depositToken) return;
    try {
      await deposit({
        token: depositToken,
        amount: amountAsBigInt
      });
    } catch (e: any) {
      setModalError(mapErrorMessage(e?.message ?? "Transaction failed"));
      setModalStep("error");
    }
  };

  // Keep modal state in sync with hook lifecycle
  useEffect(() => {
    if (step && step !== "idle") {
      setModalOpen(true);
      setModalStep(step as TxStep);
    }
  }, [step]);

  useEffect(() => {
    if (error) {
      setModalError(mapErrorMessage(error.message ?? "Transaction failed"));
      setModalOpen(true);
      setModalStep("error");
    }
  }, [error]);

  const FALLBACK_APY: Record<VaultId, number> = {
    yoUSD: 8.0,
    yoETH: 10.5,
    yoBTC: 6.5,
    yoEUR: 4.0,
    yoGOLD: 3.2
  };

  const apyPct = FALLBACK_APY[selectedVaultId] ?? 8;

  const projectValue = (days: number) => {
    if (parsedAmount <= 0) return 0;
    const apr = apyPct / 100;
    return parsedAmount * (1 + apr * (days / 365));
  };

  const projection1M = projectValue(30);
  const projection6M = projectValue(182);
  const projection1Y = projectValue(365);

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <section className="bg-yo-surface border border-yo-border rounded-2xl p-6 space-y-4">
          <h1 className="text-lg font-semibold">Smart deposit</h1>
          <p className="text-sm text-zinc-400">
            Deposit into YO savings vaults using live YO SDK routing.
          </p>

          <div className="grid gap-3 md:grid-cols-2">
            {ALL_VAULT_IDS.map((vaultId) => {
              const cardMeta = VAULT_CONFIG[vaultId];
              const vaultApy = FALLBACK_APY[vaultId];
              const isSelected = selectedVaultId === vaultId;

              return (
                <button
                  key={vaultId}
                  type="button"
                  onClick={() => setSelectedVaultId(vaultId)}
                  className={`flex flex-col items-start rounded-2xl border px-3 py-3 text-left transition ${
                    isSelected
                      ? "border-yo-green bg-yo-green/10"
                      : "border-yo-border/70 bg-black/20 hover:border-yo-green/50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-yo-green/15 text-base">
                      <span>{cardMeta.iconEmoji ?? "💧"}</span>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-zinc-100">
                        {cardMeta.displayName}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {cardMeta.riskSnippet}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex w-full items-center justify-between text-[11px] text-zinc-400">
                    <span>
                      Underlying:{" "}
                      <span className="font-mono">
                        {cardMeta.underlyingSymbol}
                      </span>
                    </span>
                    <span className="font-mono text-yo-amber">
                      {vaultApy != null
                        ? `${vaultApy.toFixed(2)}% APY`
                        : "APY —"}
                    </span>
                  </div>
                  <div className="mt-2">
                    <RiskBadge
                      percentile={{
                        yoUSD: 20,
                        yoETH: 55,
                        yoBTC: 48,
                        yoEUR: 30,
                        yoGOLD: 65
                      }[vaultId]}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-medium text-zinc-400">
              Amount (USDC)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                step="0.01"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="flex-1 rounded-xl border border-yo-border bg-black/20 px-3 py-2 text-sm outline-none focus:border-yo-green"
                placeholder="0.00"
              />
              <button
                type="button"
                className="rounded-full border border-yo-border px-3 py-1 text-xs text-zinc-300 hover:bg-zinc-900"
                onClick={() => {
                  if (!usdcBalance) return;
                  setAmountInput(usdcBalance.formatted);
                }}
              >
                MAX
              </button>
            </div>
            <p className="text-xs text-zinc-500">
              Wallet balance:{" "}
              {depositToken
                ? usdcBalance
                  ? `${usdcBalance.formatted} ${meta.underlyingSymbol}`
                  : "—"
                : "Balance will be shown once this vault's underlying token is wired."}
            </p>
            <div className="mt-2 grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-center gap-3 text-[11px] text-zinc-500">
              <div>
                <p>Deposit token</p>
                <select
                  className="mt-1 w-full rounded-xl border border-yo-border bg-black/30 px-3 py-1.5 text-xs outline-none"
                  value={meta.underlyingSymbol}
                  disabled
                >
                  <option value={meta.underlyingSymbol}>
                    {meta.underlyingSymbol}
                  </option>
                </select>
              </div>
              <div className="text-right">
                <p>Network</p>
                <p className="mt-1 text-[11px]">
                  Wallet network:{" "}
                  <span className="font-mono">
                    {chainId ?? "Not connected"}
                  </span>
                  {!walletOnRequiredChain && address && (
                    <span className="ml-1 text-yo-amber">
                      · Switch to{" "}
                      {meta.preferredChain === 8453
                        ? "Base"
                        : meta.preferredChain === 1
                        ? "Ethereum"
                        : "this vault's network"}{" "}
                      to deposit into {meta.displayName}
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          <WaveButton
            variant="primary"
            className="mt-4 bg-yo-green text-black hover:bg-emerald-400 disabled:opacity-40"
            type="button"
            onClick={handleDeposit}
            disabled={!address || !depositToken || parsedAmount <= 0}
          >
            {address
              ? walletOnRequiredChain
                ? `Deposit into ${meta.displayName}`
                : "Switch wallet network to deposit"
              : "Connect wallet first"}
          </WaveButton>
        </section>

        <section className="bg-yo-surface border border-yo-border rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold">Preview &amp; projections</h2>
          <p className="text-xs text-zinc-500">
            Live yoToken preview and rough earnings projection based on current
            APY.
          </p>
          <div className="mt-2 space-y-3 text-xs">
            <p className="text-zinc-400">
              You will receive:{" "}
              <span className="font-mono text-zinc-100">
                {previewLoading ? "…" : shares ? shares.toString() : "0"}{" "}
                {selectedVaultId}
              </span>
            </p>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div>
                <p className="text-zinc-500">1 month</p>
                <p className="font-mono text-yo-amber">
                  {formatUSD(projection1M)}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">6 months</p>
                <p className="font-mono text-yo-amber">
                  {formatUSD(projection6M)}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">1 year</p>
                <p className="font-mono text-yo-amber">
                  {formatUSD(projection1Y)}
                </p>
              </div>
            </div>
            <div className="mt-2 space-y-1">
              <p className="text-[11px] text-zinc-500">
                Vault comparison (1y projection, assuming same deposit)
              </p>
              <div className="space-y-1">
                {ALL_VAULT_IDS.map((vaultId) => {
                  const meta = VAULT_CONFIG[vaultId];
                  const apy = FALLBACK_APY[vaultId] ?? apyPct;
                  const projected =
                    parsedAmount > 0
                      ? parsedAmount * (1 + (apy / 100) * (365 / 365))
                      : 0;
                  const ratio =
                    parsedAmount > 0
                      ? Math.min(
                          1,
                          projected / (projection1Y || projected || 1)
                        )
                      : 0;

                  return (
                    <div
                      key={vaultId}
                      className="flex items-center gap-2 text-[11px]"
                    >
                      <span className="w-20 truncate text-zinc-400">
                        {meta.displayName}
                      </span>
                      <div className="flex-1 overflow-hidden rounded-full bg-zinc-900/80">
                        <div
                          className="h-1.5 rounded-full bg-yo-green"
                          style={{ width: `${ratio * 100}%` }}
                        />
                      </div>
                      <span className="w-14 text-right font-mono text-zinc-300">
                        {apy.toFixed(1)}%
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="text-[10px] text-zinc-500">
                Projections are approximate and based on current APY; on-chain
                returns will vary.
              </p>
            </div>
          </div>
        </section>
      </div>

      <TxStatusModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Deposit into ${meta.displayName}`}
        step={modalStep}
        amountUSD={parsedAmount}
        chainId={requiredChainId ?? null}
        hash={hash ?? modalHash}
        approveHash={approveHash ?? modalApproveHash}
        errorMessage={modalError}
      />
    </>
  );
}


import { formatUSD } from "../../lib/formatters";
import { buildExplorerLink, getChainInfo } from "../../lib/chains";
import { mapErrorMessage } from "../../lib/errorMessages";

export type TxStep =
  | "idle"
  | "switching-chain"
  | "approving"
  | "depositing"
  | "redeeming"
  | "waiting"
  | "success"
  | "error";

interface TxStatusModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  step: TxStep;
  amountUSD?: number;
  chainId?: number | null;
  hash?: string | null;
  approveHash?: string | null;
  errorMessage?: string | null;
}

const STEP_LABELS: Record<TxStep, string> = {
  idle: "Ready",
  "switching-chain": "Switching network",
  approving: "Approving token",
  depositing: "Depositing",
  redeeming: "Redeeming",
  waiting: "Waiting for confirmation",
  success: "Confirmed",
  error: "Error"
};

const STEP_SUBTEXT: Record<TxStep, string> = {
  idle: "Ready to submit.",
  "switching-chain": "Please approve network switch in your wallet.",
  approving: "Token approval transaction is being prepared.",
  depositing: "Submitting deposit transaction to the vault.",
  redeeming: "Submitting redeem transaction to the vault.",
  waiting: "Waiting for block confirmation.",
  success: "Transaction confirmed successfully.",
  error: "Transaction did not complete."
};

export function TxStatusModal({
  open,
  onClose,
  title,
  step,
  amountUSD,
  chainId,
  hash,
  approveHash,
  errorMessage
}: TxStatusModalProps) {
  const isError = step === "error";
  const isSuccess = step === "success";
  const chainInfo = getChainInfo(chainId ?? undefined);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md rounded-2xl border border-yo-border bg-yo-surface p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">{title}</p>
            <p className="mt-1 text-xs text-zinc-500">
              {STEP_LABELS[step]}
              {chainInfo ? ` · ${chainInfo.shortName}` : ""}
            </p>
            <p className="mt-1 text-[11px] text-zinc-600">{STEP_SUBTEXT[step]}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-zinc-500 hover:text-zinc-200"
          >
            Esc
          </button>
        </div>

        {typeof amountUSD === "number" && amountUSD > 0 && (
          <p className="mt-3 text-sm text-zinc-300">
            Amount:{" "}
            <span className="font-mono">
              {formatUSD(amountUSD)}
            </span>
          </p>
        )}

        <div className="mt-4 space-y-2 text-xs">
          {approveHash && (
            <p className="break-all text-zinc-400">
              Approval tx:{" "}
              {chainInfo ? (
                <a
                  href={buildExplorerLink(chainInfo.id, approveHash)!}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono underline underline-offset-2"
                >
                  {approveHash}
                </a>
              ) : (
                <span className="font-mono">{approveHash}</span>
              )}
            </p>
          )}
          {hash && (
            <p className="break-all text-zinc-400">
              Main tx:{" "}
              {chainInfo ? (
                <a
                  href={buildExplorerLink(chainInfo.id, hash)!}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono underline underline-offset-2"
                >
                  {hash}
                </a>
              ) : (
                <span className="font-mono">{hash}</span>
              )}
            </p>
          )}
        </div>

        {isError && errorMessage && (
          <p className="mt-4 rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-400">
            {mapErrorMessage(errorMessage)}
          </p>
        )}

        {isSuccess && (
          <p className="mt-4 rounded-md bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            Transaction confirmed on-chain. Your jar and positions will refresh
            shortly.
          </p>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-yo-border px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-900"
          >
            {isSuccess || isError ? "Close" : "Hide"}
          </button>
        </div>
      </div>
    </div>
  );
}


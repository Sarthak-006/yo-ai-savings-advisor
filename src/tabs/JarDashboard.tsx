import SavingsJar from "../components/SavingsJar/SavingsJar";
import { usePortfolio } from "../hooks/usePortfolio";
import { formatUSD } from "../lib/formatters";
import type { VaultId, VaultPosition } from "../types/vault.types";
import { VAULT_CONFIG } from "../lib/vaultConfig";
import { useUiStore } from "../store/uiStore";
import { useVaultTransactionHistory } from "@yo-protocol/react";
import { buildExplorerLink, getChainInfo } from "../lib/chains";
import { RiskBadge } from "../components/RiskBadge/RiskBadge";

function VaultRow({ position }: { position: VaultPosition }) {
  const meta = VAULT_CONFIG[position.vaultId];
  const divisor = 10 ** position.decimals;
  const assets = Number(position.balanceAssets) / divisor;

  return (
    <div className="flex items-center justify-between rounded-xl border border-yo-border/60 bg-black/20 px-3 py-2.5 text-xs">
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-yo-green/10 text-base">
          <span>{meta.iconEmoji ?? "💧"}</span>
        </div>
        <div>
          <p className="font-medium text-zinc-100">{meta.displayName}</p>
          <div className="mt-1">
            <RiskBadge
              percentile={{
                yoUSD: 20,
                yoETH: 55,
                yoBTC: 48,
                yoEUR: 30,
                yoGOLD: 65
              }[position.vaultId]}
            />
          </div>
          <p className="text-[11px] text-zinc-500">
            {assets.toFixed(4)} {position.underlyingSymbol}
          </p>
        </div>
      </div>
      <div className="text-right text-[11px] text-zinc-400">
        <p>{meta.underlyingSymbol} · Chain ID {position.chainId}</p>
      </div>
    </div>
  );
}

function formatTimeAgo(timestampMs: number): string {
  const diff = Date.now() - timestampMs;
  const minutes = Math.floor(diff / (1000 * 60));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

interface VaultActivityListProps {
  vaultId: VaultId;
}

function VaultActivityList({ vaultId }: VaultActivityListProps) {
  const { history, isLoading } = useVaultTransactionHistory(vaultId, {
    limit: 10,
    allNetworks: true
  } as any);

  if (isLoading) {
    return (
      <p className="text-xs text-zinc-500">
        Loading recent activity for {VAULT_CONFIG[vaultId].displayName}…
      </p>
    );
  }

  if (!history || !Array.isArray(history) || history.length === 0) {
    return (
      <p className="text-xs text-zinc-500">
        No recent deposits or redeems for {VAULT_CONFIG[vaultId].displayName}.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {history.slice(0, 5).map((tx: any) => {
        const isDeposit = tx.type === "deposit";
        const amount = tx.amountUSD ?? tx.amount ?? 0;
        const chainId = tx.chainId ?? tx.networkId ?? null;
        const hash = tx.hash ?? tx.txHash ?? "";
        const timestampMs =
          typeof tx.timestamp === "number"
            ? tx.timestamp * 1000
            : Date.parse(tx.timestamp ?? "");

        const timeAgo = isNaN(timestampMs)
          ? ""
          : formatTimeAgo(timestampMs);

        const explorerLink =
          chainId && hash ? buildExplorerLink(chainId, hash) : undefined;

        return (
          <li
            key={hash + String(timestampMs)}
            className="flex items-center justify-between rounded-xl border border-yo-border/60 bg-black/20 px-3 py-2 text-[11px]"
          >
            <div className="space-y-0.5">
              <p className="font-medium text-zinc-100">
                {isDeposit ? "Deposit" : "Redeem"} · {VAULT_CONFIG[vaultId].underlyingSymbol}
              </p>
              <p className="text-zinc-400">
                {amount
                  ? `${amount.toLocaleString(undefined, {
                      maximumFractionDigits: 4
                    })} USD`
                  : "Amount unavailable"}
              </p>
              {timeAgo && (
                <p className="text-[10px] text-zinc-500">{timeAgo}</p>
              )}
            </div>
            {explorerLink && (
              <a
                href={explorerLink}
                target="_blank"
                rel="noreferrer"
                className="text-[10px] font-mono text-yo-green underline underline-offset-2"
              >
                View tx
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function JarDashboardTab() {
  const { totals, positions, isLoading, hasError } = usePortfolio();
  const selectedChainId = useUiStore((s) => s.selectedChainId);
  const setChainId = useUiStore((s) => s.setChainId);
  const totalDisplay = formatUSD(totals.currentValueUSD);
  const selectedChainInfo = getChainInfo(selectedChainId);

  const activePositions = Object.values(positions).filter(
    (p): p is VaultPosition =>
      !!p && p.balanceShares > 0n && p.chainId === selectedChainId
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="space-y-6">
        <div>
          <p className="text-sm text-zinc-400 mb-1">Your savings</p>
          <p className="text-4xl md:text-5xl font-mono">
            {isLoading ? "…" : totalDisplay}
          </p>
          {hasError && (
            <p className="mt-1 text-xs text-amber-300">
              Some live data is temporarily unavailable. Showing last-known values.
            </p>
          )}
        </div>
        <SavingsJar />
      </section>
      <section className="space-y-4">
        <div className="bg-yo-surface border border-yo-border rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">
              Vault breakdown
              {selectedChainInfo && (
                <span className="ml-2 text-[11px] font-normal text-zinc-500">
                  ({selectedChainInfo.shortName})
                </span>
              )}
            </h2>
            <select
              value={selectedChainId}
              onChange={(e) => setChainId(Number(e.target.value))}
              className="rounded-full border border-yo-border bg-black/40 px-3 py-1 text-[11px] text-zinc-300 outline-none"
            >
              <option value={8453}>Base</option>
              <option value={1}>Ethereum</option>
              <option value={42161}>Arbitrum</option>
            </select>
          </div>
          {activePositions.length === 0 ? (
            <p className="text-xs text-zinc-500">
              No active YO positions on{" "}
              {selectedChainInfo?.shortName ?? "this network"} yet. After you
              deposit into a YO vault on this chain, it will appear here.
            </p>
          ) : (
            <div className="space-y-2">
              {activePositions.map((p) => (
                <VaultRow key={p.vaultId} position={p} />
              ))}
            </div>
          )}
        </div>
        <div className="bg-yo-surface border border-yo-border rounded-2xl p-4 space-y-3">
          <h2 className="text-sm font-semibold">Recent activity</h2>
          {activePositions.length === 0 ? (
            <p className="text-xs text-zinc-500">
              After you start saving, your latest deposits and redeems across YO
              vaults will show up here.
            </p>
          ) : (
            <>
              {[...new Set(activePositions.map((p) => p.vaultId))].map(
                (vaultId) => (
                  <div key={vaultId} className="space-y-1">
                    <p className="text-[11px] font-medium text-zinc-300">
                      {VAULT_CONFIG[vaultId].displayName}
                    </p>
                    <VaultActivityList vaultId={vaultId} />
                  </div>
                )
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}


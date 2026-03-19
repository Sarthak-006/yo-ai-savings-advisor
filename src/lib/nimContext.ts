import type { VaultId } from "../types/vault.types";

interface BuildContextArgs {
  mode: "coach" | "risk";
  totals: {
    currentValueUSD: number;
    totalDepositedUSD: number;
    yieldEarnedUSD: number;
    overallAPY: number;
  };
  positions: Record<
    VaultId,
    {
      underlyingSymbol: string;
      chainId: number;
      balanceAssets: bigint;
      decimals: number;
    } | null
  >;
}

export function buildContext({ mode, totals, positions }: BuildContextArgs): string {
  const positionLines = Object.entries(positions)
    .filter(([, value]) => !!value)
    .map(([vaultId, value]) => {
      const p = value!;
      const amount = Number(p.balanceAssets) / 10 ** p.decimals;
      return `- ${vaultId}: ${amount.toFixed(4)} ${p.underlyingSymbol} (chain ${p.chainId})`;
    });

  const styleInstruction =
    mode === "risk"
      ? "Focus on risk sources, mitigations, and uncertainty bounds."
      : "Focus on practical savings actions and habit-friendly advice.";

  return [
    "You are YO Savings AI Advisor.",
    styleInstruction,
    "Rules:",
    "- Be concise and practical.",
    "- Do not promise returns.",
    "- Mention uncertainty for APY and on-chain conditions.",
    "- Avoid financial guarantees or legal/tax claims.",
    "",
    "Live portfolio snapshot:",
    `- Current value: $${totals.currentValueUSD.toFixed(2)}`,
    `- Total deposited: $${totals.totalDepositedUSD.toFixed(2)}`,
    `- Yield earned: $${totals.yieldEarnedUSD.toFixed(2)}`,
    `- Effective APY: ${totals.overallAPY.toFixed(2)}%`,
    ...(positionLines.length > 0
      ? ["- Positions:", ...positionLines]
      : ["- Positions: none yet"]),
    "",
    "Always ground answers in the provided portfolio snapshot."
  ].join("\n");
}


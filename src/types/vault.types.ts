import type { SupportedChainId } from "../lib/chains";

export type VaultId = "yoUSD" | "yoETH" | "yoBTC" | "yoEUR" | "yoGOLD";

export interface VaultMetadata {
  id: VaultId;
  displayName: string;
  underlyingSymbol: string;
  decimals: number;
  riskSnippet: string;
  supportedChains: SupportedChainId[];
  iconEmoji?: string;
}

export interface VaultPosition {
  vaultId: VaultId;
  chainId: number;
  symbol: string;
  underlyingSymbol: string;
  decimals: number;
  balanceShares: bigint;
  balanceAssets: bigint;
  depositedAssets: bigint;
}


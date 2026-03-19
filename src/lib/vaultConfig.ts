import { base, mainnet, arbitrum } from "wagmi/chains";
import type { Address } from "viem";
import type { SupportedChainId } from "./chains";
import type { VaultId } from "../types/vault.types";

export interface VaultConfig {
  id: VaultId;
  displayName: string;
  description: string;
  underlyingSymbol: string;
  decimals: number;
  supportedChains: SupportedChainId[];
  preferredChain: SupportedChainId;
  riskSnippet: string;
  iconEmoji?: string;
  depositTokens: Partial<Record<SupportedChainId, Address>>;
}

export const VAULT_CONFIG: Record<VaultId, VaultConfig> = {
  yoUSD: {
    id: "yoUSD",
    displayName: "YO USD Savings",
    description: "USDC-based savings vault on Base with diversified DeFi yield.",
    underlyingSymbol: "USDC",
    decimals: 6,
    supportedChains: [base.id],
    preferredChain: base.id,
    riskSnippet:
      "Diversified on‑chain USD savings vault targeting conservative, stablecoin‑denominated yield.",
    depositTokens: {
      [base.id]:
        "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as Address // USDC (Base)
    },
    iconEmoji: "💵"
  },
  yoETH: {
    id: "yoETH",
    displayName: "YO ETH Yield",
    description:
      "ETH-denominated yield vault available on Ethereum and Base with conservative DeFi strategies.",
    underlyingSymbol: "WETH",
    decimals: 18,
    supportedChains: [mainnet.id, base.id],
    preferredChain: mainnet.id,
    riskSnippet:
      "ETH‑denominated yield with exposure to liquid staking and restaking strategies.",
    depositTokens: {
      [mainnet.id]:
        "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2" as Address, // WETH (Ethereum)
      [base.id]:
        "0x4200000000000000000000000000000000000006" as Address // WETH (Base)
    },
    iconEmoji: "⚡"
  },
  yoBTC: {
    id: "yoBTC",
    displayName: "YO BTC Yield",
    description: "Bitcoin exposure via cbBTC with onchain yield on Base.",
    underlyingSymbol: "cbBTC",
    decimals: 8,
    supportedChains: [base.id],
    preferredChain: base.id,
    riskSnippet:
      "BTC‑denominated exposure to on‑chain yield strategies using wrapped bitcoin on Base.",
    depositTokens: {
      // TODO: add cbBTC on Base when address is needed
    },
    iconEmoji: "₿"
  },
  yoEUR: {
    id: "yoEUR",
    displayName: "YO Euro Savings",
    description: "Euro-denominated savings powered by EURC on Base.",
    underlyingSymbol: "EURC",
    decimals: 6,
    supportedChains: [base.id],
    preferredChain: base.id,
    riskSnippet:
      "Euro‑denominated savings vault designed for lower volatility and conservative growth.",
    depositTokens: {
      // TODO: add EURC on Base when address is needed
    },
    iconEmoji: "💶"
  },
  yoGOLD: {
    id: "yoGOLD",
    displayName: "YO Gold Yield",
    description: "Tokenized gold (XAUt) yield vault on Ethereum Mainnet.",
    underlyingSymbol: "XAUt",
    decimals: 6,
    supportedChains: [mainnet.id],
    preferredChain: mainnet.id,
    riskSnippet:
      "On‑chain gold exposure vault targeting long‑term store‑of‑value style yield.",
    depositTokens: {
      // TODO: add XAUt on Ethereum when address is needed
    },
    iconEmoji: "🥇"
  }
};

export function getVaultConfig(id: VaultId): VaultConfig {
  return VAULT_CONFIG[id];
}


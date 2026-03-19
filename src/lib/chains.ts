import { base, mainnet, arbitrum } from "wagmi/chains";

export type SupportedChainId = typeof base.id | typeof mainnet.id | typeof arbitrum.id;

interface ChainInfo {
  id: SupportedChainId;
  name: string;
  shortName: string;
  explorerUrl: string;
}

export const CHAINS: Record<SupportedChainId, ChainInfo> = {
  [base.id]: {
    id: base.id,
    name: "Base",
    shortName: "Base",
    explorerUrl: "https://basescan.org"
  },
  [mainnet.id]: {
    id: mainnet.id,
    name: "Ethereum Mainnet",
    shortName: "Ethereum",
    explorerUrl: "https://etherscan.io"
  },
  [arbitrum.id]: {
    id: arbitrum.id,
    name: "Arbitrum One",
    shortName: "Arbitrum",
    explorerUrl: "https://arbiscan.io"
  }
};

export function getChainInfo(chainId?: number | null): ChainInfo | undefined {
  if (!chainId) return undefined;
  return CHAINS[chainId as SupportedChainId];
}

export function buildExplorerLink(chainId: number | null | undefined, txHash: string) {
  const info = getChainInfo(chainId ?? undefined);
  if (!info) return undefined;
  return `${info.explorerUrl}/tx/${txHash}`;
}


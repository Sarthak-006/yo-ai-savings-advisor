import { http } from "viem";
import { base, mainnet, arbitrum } from "wagmi/chains";
import { getDefaultConfig } from "@rainbow-me/rainbowkit";

const WC_PROJECT_ID =
  (import.meta.env.VITE_WC_PROJECT_ID as string | undefined) ??
  "demo-project-id";
const ALCHEMY_KEY = import.meta.env.VITE_ALCHEMY_KEY as string;

export const chains = [base, mainnet, arbitrum] as const;

export const wagmiConfig = getDefaultConfig({
  appName: "YO Savings",
  projectId: WC_PROJECT_ID,
  chains,
  transports: {
    [base.id]: http(`https://base-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}`),
    [mainnet.id]: http(`https://eth-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}`),
    [arbitrum.id]: http(`https://arb-mainnet.g.alchemy.com/v2/${ALCHEMY_KEY}`)
  },
  ssr: false
});


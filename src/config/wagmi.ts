import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import {
  metaMaskWallet,
  trustWallet,
  coinbaseWallet,
  walletConnectWallet,
  rainbowWallet,
  okxWallet,
  bitgetWallet,
  binanceWallet,
  bybitWallet,
  injectedWallet,
} from '@rainbow-me/rainbowkit/wallets'
import { bsc, bscTestnet } from 'wagmi/chains'
import { http } from 'wagmi'

// Get your project ID from https://cloud.walletconnect.com
const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID

// Custom BSC chains with reliable public RPC endpoints
const bscWithRpc = {
  ...bsc,
  rpcUrls: {
    default: { http: ['https://bsc-dataseed1.binance.org'] },
    public: { http: ['https://bsc-dataseed1.binance.org'] },
  },
}

const bscTestnetWithRpc = {
  ...bscTestnet,
  rpcUrls: {
    default: { http: ['https://data-seed-prebsc-1-s1.binance.org:8545'] },
    public: { http: ['https://data-seed-prebsc-1-s1.binance.org:8545'] },
  },
}

export const config = getDefaultConfig({
  appName: 'BitFlux',
  projectId,
  chains: [bscWithRpc, bscTestnetWithRpc] as any,
  transports: {
    [bsc.id]: http('https://bsc-dataseed1.binance.org'),
    [bscTestnet.id]: http('https://data-seed-prebsc-1-s1.binance.org:8545'),
  },
  ssr: false,
  wallets: [
    {
      groupName: 'Popular',
      wallets: [
        metaMaskWallet,
        trustWallet,
        binanceWallet,
        okxWallet,
        bybitWallet,
        bitgetWallet,
        coinbaseWallet,
        walletConnectWallet,
      ],
    },
    {
      groupName: 'More',
      wallets: [
        rainbowWallet,
        injectedWallet,
      ],
    },
  ],
})

declare module 'wagmi' {
  interface Register {
    config: typeof config
  }
}

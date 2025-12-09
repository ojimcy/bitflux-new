// Smart contract addresses for different networks
export const CONTRACT_ADDRESSES = {
  // BSC Mainnet
  mainnet: {
    vault: "0x25CB5A86431a4237287Eea25A2D7B9Ab70F7204C",
    usdt: "0x55d398326f99059fF775485246999027B3197955",
    wbnb: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",
    pancakeRouter: "0x10ED43C718714eb63d5aA57B78B54704E256024E",
    vUSDT: "0xfD5840Cd36d94D7229439859C0112a4185BC0255",
    comptroller: "0xfD36E2c2a6789Db23113685031d7F16329158384",
  },
  // BSC Testnet
  testnet: {
    vault: "0x25CB5A86431a4237287Eea25A2D7B9Ab70F7204C",
    usdt: "0x55d398326f99059fF775485246999027B3197955", // USDT on testnet
    wbnb: "0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd",
    pancakeRouter: "0xD99D1c33F9fC3444f8101754aBC46c52416550D1",
    vUSDT: "0xb7526572FFE56AB9D7489838Bf2E18e3323b441A", // Venus vUSDT testnet
    comptroller: "0x94d1820b2D1c7c7452A163983Dc888CEC546b77D",
  },
} as const;

export type NetworkType = keyof typeof CONTRACT_ADDRESSES;

// Get the current network from environment variable
export function getCurrentNetwork(): NetworkType {
  const network = import.meta.env.VITE_NETWORK as NetworkType;
  return network === "mainnet" || network === "testnet" ? network : "testnet";
}

// Get contract address for the current network
export function getContractAddress(
  contract: keyof (typeof CONTRACT_ADDRESSES)["mainnet"],
): `0x${string}` {
  const network = getCurrentNetwork();
  return CONTRACT_ADDRESSES[network][contract] as `0x${string}`;
}

// Helper to get all addresses for current network
export function getAllAddresses() {
  const network = getCurrentNetwork();
  return CONTRACT_ADDRESSES[network];
}

// Chain IDs
export const CHAIN_IDS = {
  mainnet: 56, // BSC Mainnet
  testnet: 97, // BSC Testnet
} as const;

export function getChainId(): number {
  const network = getCurrentNetwork();
  return CHAIN_IDS[network];
}

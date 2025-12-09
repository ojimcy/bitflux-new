// Application constants for BitFlux

// Deposit plan IDs (uint8 values used in contract)
export const PLAN_IDS = {
  FLEXIBLE: 0,
  STANDARD: 1,
  PREMIUM: 2,
} as const

// Default plan configuration (will be fetched from contract)
// These are fallback values matching the original mockData
export const DEFAULT_PLAN_CONFIG = {
  [PLAN_IDS.FLEXIBLE]: {
    id: PLAN_IDS.FLEXIBLE,
    name: "Flexible",
    duration: 86400, // 1 day in seconds
    returnRate: 0.4, // 0.4%
    minDeposit: 1,
    description: "1-day lock, 0.4% fixed return",
    badge: "Quick",
  },
  [PLAN_IDS.STANDARD]: {
    id: PLAN_IDS.STANDARD,
    name: "Standard",
    duration: 691200, // 8 days in seconds
    returnRate: 4, // 4%
    minDeposit: 1,
    description: "8-day lock, 4% fixed return",
    badge: "Popular",
  },
  [PLAN_IDS.PREMIUM]: {
    id: PLAN_IDS.PREMIUM,
    name: "Premium",
    duration: 2419200, // 28 days in seconds
    returnRate: 24, // 24%
    minDeposit: 1,
    description: "28-day lock, 24% fixed return",
    badge: "Best Rate",
  },
} as const

// Minimum deposit (from contract: 1e6 = $1 USDT with 6 decimals)
export const MIN_DEPOSIT_USD = 1_000_000n // 1 USDT (6 decimals)

// USDT decimals
export const USDT_DECIMALS = 6

// BNB decimals
export const BNB_DECIMALS = 18

// Referral levels (contract supports 6 levels)
export const REFERRAL_LEVELS = 6

// Transaction confirmation requirements
export const TX_CONFIRMATIONS = 1

// Query refetch intervals (in milliseconds)
// Set to false to disable automatic refetching (only fetch on mount)
export const REFETCH_INTERVALS = {
  USER_DEPOSITS: false, // Only fetch on mount to reduce blockchain calls
  PLAN_CONFIG: false, // Only fetch on mount (configs rarely change)
  GLOBAL_STATS: false, // Only fetch on mount to reduce blockchain calls
  USER_STATS: false, // Only fetch on mount to reduce blockchain calls
  REFERRALS: false, // Only fetch on mount to reduce blockchain calls
  BALANCES: false, // Only fetch on mount to reduce blockchain calls
} as const

// Block explorer URLs
export const BLOCK_EXPLORER_URLS = {
  mainnet: "https://bscscan.com",
  testnet: "https://testnet.bscscan.com",
} as const

// Get block explorer URL for transaction
export function getTxExplorerUrl(txHash: string, network: "mainnet" | "testnet" = "testnet"): string {
  return `${BLOCK_EXPLORER_URLS[network]}/tx/${txHash}`
}

// Get block explorer URL for address
export function getAddressExplorerUrl(address: string, network: "mainnet" | "testnet" = "testnet"): string {
  return `${BLOCK_EXPLORER_URLS[network]}/address/${address}`
}

// Format USDT amount (6 decimals)
export function formatUSDT(amount: bigint): string {
  const value = Number(amount) / 10 ** USDT_DECIMALS
  return value.toFixed(2)
}

// Legacy alias for backwards compatibility
export const formatUSDC = formatUSDT

// Format BNB amount (18 decimals)
export function formatBNB(amount: bigint): string {
  const value = Number(amount) / 10 ** BNB_DECIMALS
  return value.toFixed(4)
}

// Parse USDT amount to contract format
export function parseUSDT(amount: string | number): bigint {
  const numAmount = typeof amount === "string" ? parseFloat(amount) : amount
  return BigInt(Math.floor(numAmount * 10 ** USDT_DECIMALS))
}

// Legacy alias for backwards compatibility
export const parseUSDC = parseUSDT

// Parse BNB amount to contract format
export function parseBNB(amount: string | number): bigint {
  const numAmount = typeof amount === "string" ? parseFloat(amount) : amount
  return BigInt(Math.floor(numAmount * 10 ** BNB_DECIMALS))
}

// Calculate returns from maturity amount
export function calculateReturns(amount: bigint, maturityAmount: bigint): bigint {
  return maturityAmount - amount
}

// Calculate return percentage
export function calculateReturnPercentage(amount: bigint, maturityAmount: bigint): number {
  if (amount === 0n) return 0
  const returns = maturityAmount - amount
  return (Number(returns) / Number(amount)) * 100
}

// Check if deposit is matured
export function isDepositMatured(maturityTime: bigint): boolean {
  const now = BigInt(Math.floor(Date.now() / 1000))
  return now >= maturityTime
}

// Get time until maturity
export function getTimeUntilMaturity(maturityTime: bigint): {
  days: number
  hours: number
  minutes: number
  seconds: number
  totalSeconds: number
} {
  const now = BigInt(Math.floor(Date.now() / 1000))
  const diff = maturityTime - now
  const totalSeconds = Number(diff)

  if (totalSeconds <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 }
  }

  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return { days, hours, minutes, seconds, totalSeconds }
}

// Format time until maturity
export function formatTimeUntilMaturity(maturityTime: bigint): string {
  const { days, hours, minutes, totalSeconds } = getTimeUntilMaturity(maturityTime)

  if (totalSeconds <= 0) {
    return "Matured"
  }

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }

  return `${minutes}m`
}

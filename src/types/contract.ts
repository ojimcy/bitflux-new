// TypeScript types for contract data structures

export interface DepositPlan {
  id: number
  name: string
  duration: number // seconds
  returnRate: number // percentage
  minDeposit: number
  description: string
  badge?: string
}

export interface Deposit {
  depositId: bigint
  user: `0x${string}`
  amount: bigint
  maturityAmount: bigint
  timestamp: bigint
  maturityTime: bigint
  plan: number
  referrer: `0x${string}`
  withdrawn: boolean
}

export interface DepositWithMetadata extends Deposit {
  // Computed fields for UI
  returns: bigint
  returnPercentage: number
  isMatured: boolean
  timeUntilMaturity: string
  asset: "USDC" // All deposits are in USDC
  planName: string
}

export interface UserStats {
  totalInvested: bigint
  totalWithdrawn: bigint
  activeDeposits: number
  maturedDeposits: number
  referralEarnings: bigint
}

export interface ReferralData {
  referrer: `0x${string}` | null
  upline: readonly [`0x${string}`, `0x${string}`, `0x${string}`, `0x${string}`, `0x${string}`, `0x${string}`]
  directReferrals: readonly `0x${string}`[]
  earnings: bigint
}

export interface ReferralLevel {
  level: number
  referrer: `0x${string}` | null
  hasReferrer: boolean
}

export interface PlanStats {
  depositCount: bigint
  totalVolume: bigint
}

export interface GlobalStats {
  totalValueLocked: bigint
  totalUsers: bigint
  totalDeposits: bigint
  totalMaturedDeposits: bigint
  activeDeposits: bigint
  totalWithdrawn: bigint
}

export interface Position {
  positionId: bigint
  token: `0x${string}`
  vToken: `0x${string}`
  isLong: boolean
  collateralAmount: bigint
  borrowedAmount: bigint
  quantity: bigint
  entryPrice: bigint
  takeProfitPrice: bigint
  stopLossPrice: bigint
  timestamp: bigint
  isOpen: boolean
  trader: `0x${string}`
}

export interface PositionDetails {
  position: Position
  currentPrice: bigint
  pnl: bigint
}

// Transaction states
export type TransactionStatus = "idle" | "preparing" | "pending" | "confirming" | "success" | "error"

export interface TransactionState {
  status: TransactionStatus
  hash?: `0x${string}`
  error?: string
  confirmations?: number
}

// Deposit transaction specific state
export interface DepositTransactionState extends TransactionState {
  depositId?: bigint
  amount?: bigint
  plan?: number
}

// Withdrawal transaction specific state
export interface WithdrawalTransactionState extends TransactionState {
  depositIds?: bigint[]
  totalAmount?: bigint
}

// Contract error types
export type ContractErrorType =
  | "InsufficientDeposit"
  | "InvalidPlan"
  | "InvalidReferrer"
  | "CircularReferral"
  | "NotMatured"
  | "AlreadyWithdrawn"
  | "DepositNotFound"
  | "InsufficientBalance"
  | "UserRejected"
  | "NetworkError"
  | "UnknownError"

export interface ContractError {
  type: ContractErrorType
  message: string
  originalError?: unknown
}

// Helper type guards
export function isDepositMatured(deposit: Deposit): boolean {
  const now = BigInt(Math.floor(Date.now() / 1000))
  return now >= deposit.maturityTime
}

export function isZeroAddress(address: `0x${string}` | undefined | null): boolean {
  return !address || address === "0x0000000000000000000000000000000000000000"
}

export function hasReferrer(referrer: `0x${string}` | undefined | null): boolean {
  return !isZeroAddress(referrer)
}

// Type for plan configuration from contract
export interface ContractPlanConfig {
  duration: bigint // in seconds
  multiplier: bigint // basis points (e.g., 40 = 0.4%, 400 = 4%)
}

// Mapping of deposit status
export type DepositStatus = "active" | "matured" | "withdrawn"

export function getDepositStatus(deposit: Deposit): DepositStatus {
  if (deposit.withdrawn) return "withdrawn"
  if (isDepositMatured(deposit)) return "matured"
  return "active"
}

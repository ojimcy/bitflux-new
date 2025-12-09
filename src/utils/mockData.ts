// Mock deposit plans
export interface DepositPlan {
  id: string;
  name: string;
  duration: number; // days
  returnRate: number; // fixed return percentage for the duration
  minDeposit: number;
  description: string;
  badge?: string;
}

export const DEPOSIT_PLANS: DepositPlan[] = [
  {
    id: "flexible",
    name: "Flexible",
    duration: 3,
    returnRate: 1.2,
    minDeposit: 1,
    description: "3-day lock, 1.2% fixed return",
    badge: "Quick",
  },
  {
    id: "standard",
    name: "Standard",
    duration: 8,
    returnRate: 4,
    minDeposit: 1,
    description: "8-day lock, 4% fixed return",
    badge: "Popular",
  },
  {
    id: "premium",
    name: "Premium",
    duration: 28,
    returnRate: 24,
    minDeposit: 1,
    description: "28-day lock, 24% fixed return",
    badge: "Best Rate",
  },
];

export interface Deposit {
  id: string;
  plan: string;
  amount: number;
  asset: "BNB" | "USDC";
  startDate: Date;
  maturityDate: Date;
  status: "active" | "matured" | "withdrawn";
  returns: number;
  referralBonus: number;
}

export interface UserStats {
  totalInvested: number;
  activeDeposits: number;
  matured: number;
  referralEarnings: number;
}

// Mock user wallet
export const mockWallet = {
  address: "0x742d35Cc6634C0532925a3b844Bc5e5c78eC4ff3",
  balance: 45.5,
  balanceUSDC: 12500.0,
};

// Mock deposits
export const mockDeposits: Deposit[] = [
  {
    id: "dep_1",
    plan: "Premium",
    amount: 10,
    asset: "BNB",
    startDate: new Date("2024-10-15"),
    maturityDate: new Date("2025-01-13"),
    status: "active",
    returns: 6.2,
    referralBonus: 0.5,
  },
  {
    id: "dep_2",
    plan: "Standard",
    amount: 5000,
    asset: "USDC",
    startDate: new Date("2024-11-01"),
    maturityDate: new Date("2024-12-01"),
    status: "matured",
    returns: 206.25,
    referralBonus: 15.0,
  },
  {
    id: "dep_3",
    plan: "Flexible",
    amount: 2,
    asset: "BNB",
    startDate: new Date("2024-11-20"),
    maturityDate: new Date("2025-08-20"),
    status: "active",
    returns: 0.68,
    referralBonus: 0.1,
  },
  {
    id: "dep_4",
    plan: "Standard",
    amount: 3000,
    asset: "USDC",
    startDate: new Date("2024-10-01"),
    maturityDate: new Date("2024-10-31"),
    status: "withdrawn",
    returns: 155.0,
    referralBonus: 10.0,
  },
];

export interface ReferralEarning {
  level: number;
  totalReferrals: number;
  earnings: number;
  commission: number; // percentage
}

export const mockReferralEarnings: ReferralEarning[] = [
  { level: 1, totalReferrals: 5, earnings: 250.5, commission: 5 },
  { level: 2, totalReferrals: 8, earnings: 145.2, commission: 3 },
  { level: 3, totalReferrals: 12, earnings: 98.7, commission: 2 },
  { level: 4, totalReferrals: 6, earnings: 45.3, commission: 1 },
  { level: 5, totalReferrals: 3, earnings: 12.5, commission: 0.5 },
  { level: 6, totalReferrals: 1, earnings: 2.1, commission: 0.25 },
];

// User stats calculation
export function getUserStats(): UserStats {
  const activeCount = mockDeposits.filter((d) => d.status === "active").length;
  const matureCount = mockDeposits.filter((d) => d.status === "matured").length;
  const totalInvested = mockDeposits.reduce((sum, d) => {
    const asset = d.asset === "BNB" ? 1 : 0.08; // rough conversion for display
    return sum + d.amount * asset;
  }, 0);
  const referralEarnings = mockDeposits.reduce((sum, d) => sum + d.referralBonus, 0);

  return {
    totalInvested: Math.round(totalInvested * 100) / 100,
    activeDeposits: activeCount,
    matured: matureCount,
    referralEarnings: Math.round(referralEarnings * 100) / 100,
  };
}

// Simulate transaction delay
export async function simulateTransaction(delayMs: number = 2000): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}

// Generate mock referral code
export function generateReferralCode(): string {
  return "BFX_" + Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Analytics data types
export interface DepositHistoryPoint {
  date: string;
  deposits: number;
  cumulative: number;
}

export interface ReturnsHistoryPoint {
  date: string;
  returns: number;
  cumulative: number;
}

export interface AssetAllocation {
  asset: string;
  value: number;
  percentage: number;
}

// Mock analytics data - Deposits over time
export const mockDepositHistory: DepositHistoryPoint[] = [
  { date: "Oct 1", deposits: 3000, cumulative: 3000 },
  { date: "Oct 8", deposits: 0, cumulative: 3000 },
  { date: "Oct 15", deposits: 10000, cumulative: 13000 },
  { date: "Oct 22", deposits: 0, cumulative: 13000 },
  { date: "Nov 1", deposits: 5000, cumulative: 18000 },
  { date: "Nov 8", deposits: 0, cumulative: 18000 },
  { date: "Nov 15", deposits: 0, cumulative: 18000 },
  { date: "Nov 22", deposits: 2000, cumulative: 20000 },
];

// Mock analytics data - Returns over time
export const mockReturnsHistory: ReturnsHistoryPoint[] = [
  { date: "Oct 1", returns: 0, cumulative: 0 },
  { date: "Oct 8", returns: 25.5, cumulative: 25.5 },
  { date: "Oct 15", returns: 42.3, cumulative: 67.8 },
  { date: "Oct 22", returns: 88.7, cumulative: 156.5 },
  { date: "Oct 31", returns: 155.0, cumulative: 311.5 },
  { date: "Nov 8", returns: 45.2, cumulative: 356.7 },
  { date: "Nov 15", returns: 78.9, cumulative: 435.6 },
  { date: "Nov 22", returns: 96.4, cumulative: 532.0 },
];

// Mock analytics data - Active vs Matured breakdown
export const mockDepositStatus = [
  { name: "Active", value: 12, amount: 17000 },
  { name: "Matured", value: 1, amount: 5000 },
  { name: "Withdrawn", value: 3, amount: 8000 },
];

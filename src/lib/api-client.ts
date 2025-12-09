/**
 * BitFlux API Client
 * Handles all communication with the backend API
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

/**
 * Generic API error class
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Generic API response wrapper
 */
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * User registration request
 */
export interface RegisterUserRequest {
  wallet_address: string;
  referrer_address?: string;
  referral_code?: string;
  nonce: string;
  signature: string;
}

/**
 * Nonce request
 */
export interface GetNonceRequest {
  wallet_address: string;
  referral_code?: string;
}

/**
 * Nonce response
 */
export interface NonceResponse {
  nonce: string;
  expires_at: string;
  message: string;
}

/**
 * User profile response
 */
export interface UserProfile {
  wallet_address: string;
  referrer_address?: string;
  referral_code: string;
  total_investment: number;
  active_investment: number;
  total_referral_earned: number;
  created_at: string;
}

/**
 * Check account response
 */
export interface CheckAccountResponse {
  exists: boolean;
  address?: string;
  profile?: UserProfile;
}

/**
 * Investment submission request
 */
export interface SubmitInvestmentRequest {
  tx_hash: string;
  plan_days: number; // 1, 8, or 28
}

/**
 * Investment response
 */
export interface Investment {
  order_id: number;
  wallet_address: string;
  tx_hash: string;
  amount: number;
  plan_days: number;
  return_percentage: number;
  maturity_amount: number;
  created_at: string;
  matures_at: string;
  withdrawn_at?: string;
  status: string;
}

/**
 * Investment list response
 */
export interface InvestmentListResponse {
  total: number;
  investments: Investment[];
}

/**
 * Referral reward response
 */
export interface ReferralReward {
  id: string;
  investment_id: number;
  recipient_address: string;
  generation: number;
  amount: number;
  disbursed: boolean;
  tx_hash?: string;
  created_at: string;
  disbursed_at?: string;
}

/**
 * Referral rewards list response
 */
export interface ReferralRewardsResponse {
  total: number;
  total_earned: number;
  total_disbursed: number;
  total_pending: number;
  rewards: ReferralReward[];
}

/**
 * Leaderboard entry
 */
export interface LeaderboardEntry {
  wallet_address: string;
  referral_code: string;
  total_earnings: number;
  referral_count: number;
}

/**
 * Direct referrals count response
 */
export interface DirectReferralsCountResponse {
  address: string;
  count: number;
}

/**
 * Generic fetch wrapper with error handling
 */
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const data: ApiResponse<T> = await response.json();

    if (!response.ok || !data.success) {
      throw new ApiError(
        data.error || 'An error occurred',
        response.status,
        data
      );
    }

    return data.data as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Network or parsing error
    throw new ApiError(
      error instanceof Error ? error.message : 'Network error',
      0
    );
  }
}

/**
 * API Client Methods
 */
export const apiClient = {
  /**
   * Check if account exists for wallet address
   */
  async checkAccount(walletAddress: string): Promise<CheckAccountResponse> {
    return apiFetch<CheckAccountResponse>(`/api/auth/check/${walletAddress}`, {
      method: 'GET',
    });
  },

  /**
   * Get nonce for signature-based registration
   */
  async getNonce(walletAddress: string, referralCode?: string): Promise<NonceResponse> {
    return apiFetch<NonceResponse>('/api/auth/nonce', {
      method: 'POST',
      body: JSON.stringify({
        wallet_address: walletAddress,
        referral_code: referralCode,
      }),
    });
  },

  /**
   * Register new user with signature
   */
  async registerUser(request: RegisterUserRequest): Promise<UserProfile> {
    return apiFetch<UserProfile>('/api/user/register', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  /**
   * Get user profile
   */
  async getUserProfile(walletAddress: string): Promise<UserProfile> {
    return apiFetch<UserProfile>(`/api/user/${walletAddress}`, {
      method: 'GET',
    });
  },

  /**
   * Validate referral code
   */
  async validateReferralCode(code: string): Promise<{ valid: boolean; referrer: string; referral_code: string }> {
    return apiFetch<{ valid: boolean; referrer: string; referral_code: string }>(`/api/referral/validate/${code}`, {
      method: 'GET',
    });
  },

  /**
   * Submit new investment
   */
  async submitInvestment(request: SubmitInvestmentRequest): Promise<Investment> {
    return apiFetch<Investment>('/api/investment/submit', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  /**
   * Get user investments
   */
  async getUserInvestments(
    walletAddress: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<InvestmentListResponse> {
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
    });

    return apiFetch<InvestmentListResponse>(
      `/api/investment/${walletAddress}?${params}`,
      {
        method: 'GET',
      }
    );
  },

  /**
   * Get referral rewards
   */
  async getReferralRewards(
    walletAddress: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<ReferralRewardsResponse> {
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
    });

    return apiFetch<ReferralRewardsResponse>(
      `/api/referral/${walletAddress}/rewards?${params}`,
      {
        method: 'GET',
      }
    );
  },

  /**
   * Get referral leaderboard
   */
  async getReferralLeaderboard(limit: number = 10): Promise<LeaderboardEntry[]> {
    const params = new URLSearchParams({
      limit: limit.toString(),
    });

    return apiFetch<LeaderboardEntry[]>(
      `/api/referral/leaderboard?${params}`,
      {
        method: 'GET',
      }
    );
  },

  /**
   * Get direct referrals count for a wallet address
   */
  async getDirectReferralsCount(walletAddress: string): Promise<DirectReferralsCountResponse> {
    return apiFetch<DirectReferralsCountResponse>(
      `/api/referral/${walletAddress}/count`,
      {
        method: 'GET',
      }
    );
  },

  /**
   * Health check
   */
  async healthCheck(): Promise<{ status: string }> {
    return apiFetch<{ status: string }>('/health', {
      method: 'GET',
    });
  },
};

export default apiClient;

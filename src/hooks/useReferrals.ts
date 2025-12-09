import { useAccount } from "wagmi"
import { useQuery } from "@tanstack/react-query"
import { REFETCH_INTERVALS } from "@/lib/constants"
import { apiClient } from "@/lib/api-client"

export interface ReferralLevelStats {
  level: number
  commission: number // percentage (0-100)
  totalReferrals: number
  earnings: number // Changed from bigint to number for USD amounts
}

// Static referral commission rates (17 levels)
// Levels 1-6: 10%, 5%, 4%, 3%, 1%, 1%
// Levels 7-17: 1% each
const REFERRAL_RATES = [10, 5, 4, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]

/**
 * Hook to fetch referral data for the current user from backend API
 * Returns referrer, earnings, and referral link
 */
export function useReferrals() {
  const { address } = useAccount()

  // Fetch user profile to get referrer and referral code
  const { data: userProfile, isLoading: isLoadingProfile } = useQuery({
    queryKey: ["userProfile", address],
    queryFn: async () => {
      if (!address) return null
      try {
        return await apiClient.getUserProfile(address)
      } catch (error) {
        console.error("Failed to fetch user profile:", error)
        return null
      }
    },
    enabled: !!address,
    refetchInterval: REFETCH_INTERVALS.USER_STATS,
  })

  // Fetch referral rewards data
  const { data: referralRewards, isLoading: isLoadingRewards } = useQuery({
    queryKey: ["referralRewards", address],
    queryFn: async () => {
      if (!address) return null
      try {
        return await apiClient.getReferralRewards(address)
      } catch (error) {
        console.error("Failed to fetch referral rewards:", error)
        return null
      }
    },
    enabled: !!address,
    refetchInterval: REFETCH_INTERVALS.REFERRALS,
  })

  // Fetch direct referrals count
  const { data: referralsCount, isLoading: isLoadingCount } = useQuery({
    queryKey: ["directReferralsCount", address],
    queryFn: async () => {
      if (!address) return null
      try {
        return await apiClient.getDirectReferralsCount(address)
      } catch (error) {
        console.error("Failed to fetch referrals count:", error)
        return null
      }
    },
    enabled: !!address,
    refetchInterval: REFETCH_INTERVALS.REFERRALS,
  })

  // Get the current host URL
  const baseUrl = typeof window !== 'undefined'
    ? `${window.location.protocol}//${window.location.host}`
    : 'https://bitflux.me'

  // Generate referral link using referral code
  const referralLink = userProfile?.referral_code
    ? `${baseUrl}/${userProfile.referral_code}`
    : address
      ? `${baseUrl}?ref=${address}` // Fallback to wallet address
      : ""

  // Get direct referrals count from API
  const directReferralsCount = referralsCount?.count || 0

  // Build level stats with rates
  const levelStats: ReferralLevelStats[] = REFERRAL_RATES.map((commission, index) => ({
    level: index + 1,
    commission,
    totalReferrals: index === 0 ? directReferralsCount : 0, // Only level 1 has known count
    earnings: 0, // Individual level earnings not tracked by backend, only total
  }))

  const hasReferrer = !!userProfile?.referrer_address
  const totalEarnings = referralRewards?.total_earned || 0
  const totalDisbursed = referralRewards?.total_disbursed || 0
  const totalPending = referralRewards?.total_pending || 0

  // Format earnings as USD string
  const formattedEarnings = `$${totalEarnings.toFixed(2)}`

  const isLoading = isLoadingProfile || isLoadingRewards || isLoadingCount

  return {
    referralData: {
      referrer: userProfile?.referrer_address || null,
      upline: [], // Not tracked by backend
      directReferrals: [], // Not tracked by backend
      earnings: totalEarnings,
    },
    uplineLevels: [], // Not tracked by backend
    levelStats,
    totalReferrals: directReferralsCount,
    referralLink,
    hasReferrer,
    totalEarnings,
    totalDisbursed,
    totalPending,
    formattedEarnings,
    isLoading,
  }
}

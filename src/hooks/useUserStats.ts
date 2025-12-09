import { useAccount } from "wagmi"
import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api-client"
import { REFETCH_INTERVALS } from "@/lib/constants"

/**
 * Hook to fetch user statistics from backend API
 * Returns total invested, active investment, and referral earnings
 */
export function useUserStats() {
  const { address } = useAccount()

  // Fetch user profile from backend
  const { data: profile, isLoading: isLoadingProfile } = useQuery({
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

  // Fetch investments to get counts
  const { data: investmentData, isLoading: isLoadingInvestments } = useQuery({
    queryKey: ["userInvestmentsCounts", address],
    queryFn: async () => {
      if (!address) return null
      try {
        return await apiClient.getUserInvestments(address, 100, 0)
      } catch (error) {
        console.error("Failed to fetch investments:", error)
        return null
      }
    },
    enabled: !!address,
    refetchInterval: REFETCH_INTERVALS.USER_STATS,
  })

  const investments = investmentData?.investments || []
  const activeDeposits = investments.filter((inv) => inv.status === "active").length
  const maturedDeposits = investments.filter((inv) => inv.status === "matured").length

  // Formatted versions for display
  const formatted = {
    totalInvested: profile ? profile.total_investment.toFixed(2) : "0.00",
    activeInvestment: profile ? profile.active_investment.toFixed(2) : "0.00",
    referralEarnings: profile ? profile.total_referral_earned.toFixed(2) : "0.00",
    activeDeposits,
    maturedDeposits,
  }

  return {
    profile,
    formatted,
    isLoading: isLoadingProfile || isLoadingInvestments,
  }
}

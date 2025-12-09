import { useAccount } from "wagmi"
import { useQuery } from "@tanstack/react-query"
import { apiClient, type Investment } from "@/lib/api-client"
import { REFETCH_INTERVALS } from "@/lib/constants"

/**
 * Hook to fetch user deposits from the backend API
 * Returns all investments, active investments, and matured investments
 */
export function useUserDeposits() {
  const { address } = useAccount()

  // Fetch investments from backend
  const {
    data: investmentData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["userInvestments", address],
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
    refetchInterval: REFETCH_INTERVALS.USER_DEPOSITS,
  })

  const investments = investmentData?.investments || []

  // Filter by status
  const activeDeposits = investments.filter((inv) => inv.status === "active")
  const maturedDeposits = investments.filter((inv) => inv.status === "matured")
  const withdrawnDeposits = investments.filter((inv) => inv.status === "withdrawn")

  // Get a single investment by order ID
  const getDeposit = (orderId: number): Investment | undefined => {
    return investments.find((inv) => inv.order_id === orderId)
  }

  return {
    deposits: investments,
    activeDeposits,
    maturedDeposits,
    withdrawnDeposits,
    getDeposit,
    isLoading,
    refetch,
    total: investmentData?.total || 0,
  }
}

/**
 * Hook to fetch a single deposit's details (by order_id from backend)
 */
export function useDepositDetails(orderId: number | undefined) {
  const { deposits, isLoading } = useUserDeposits()

  const deposit = orderId !== undefined
    ? deposits.find((inv) => inv.order_id === orderId)
    : undefined

  return {
    deposit,
    isLoading,
  }
}

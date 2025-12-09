import { useReadContract } from "wagmi"
import { getContractAddress } from "@/contracts/addresses"
import { BitFluxVaultABI } from "@/contracts/abis/BitFluxVaultABI"
import { DEFAULT_PLAN_CONFIG } from "@/lib/constants"
import type { DepositPlan } from "@/types/contract"

/**
 * Hook to get plan configuration
 * Returns static deposit plans with durations and return rates
 * The plan information (0.4%, 4%, and 24% returns) are static values from the contract
 */
export function usePlanConfig() {
  const vaultAddress = getContractAddress("vault")

  // Fetch min deposit requirement from contract
  const { data: minDepositUSD } = useReadContract({
    address: vaultAddress,
    abi: BitFluxVaultABI,
    functionName: "minDepositUSD",
  })

  // Use static plan configuration (these values are fixed in the contract)
  // Plan 0 (Flexible): 0.4% return, 1 day
  // Plan 1 (Standard): 4% return, 8 days
  // Plan 2 (Premium): 24% return, 28 days
  const plans: DepositPlan[] = Object.values(DEFAULT_PLAN_CONFIG).map((plan) => ({
    ...plan,
    minDeposit: minDepositUSD ? Number(minDepositUSD) / 1e6 : 1,
  }))

  // Get a specific plan by ID
  const getPlan = (planId: number): DepositPlan | undefined => {
    return plans?.find((p) => p.id === planId)
  }

  // Get plan name by ID
  const getPlanName = (planId: number): string => {
    return getPlan(planId)?.name || "Unknown"
  }

  return {
    plans,
    isLoading: false, // No loading since we use static values
    getPlan,
    getPlanName,
    minDepositUSD,
  }
}

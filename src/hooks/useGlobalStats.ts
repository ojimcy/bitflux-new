import { useReadContract } from "wagmi"
import { getContractAddress } from "@/contracts/addresses"
import { BitFluxVaultABI } from "@/contracts/abis/BitFluxVaultABI"
import { REFETCH_INTERVALS, formatUSDC } from "@/lib/constants"
import type { GlobalStats } from "@/types/contract"

/**
 * Hook to fetch global protocol statistics
 * Returns TVL, total users, total deposits, etc.
 */
export function useGlobalStats() {
  const vaultAddress = getContractAddress("vault")

  // Fetch Total Value Locked
  const { data: tvl, isLoading: isLoadingTVL } = useReadContract({
    address: vaultAddress,
    abi: BitFluxVaultABI,
    functionName: "getTotalValueLocked",
    query: {
      refetchInterval: REFETCH_INTERVALS.GLOBAL_STATS,
    },
  })

  // Fetch total users
  const { data: totalUsers, isLoading: isLoadingUsers } = useReadContract({
    address: vaultAddress,
    abi: BitFluxVaultABI,
    functionName: "getTotalUsers",
    query: {
      refetchInterval: REFETCH_INTERVALS.GLOBAL_STATS,
    },
  })

  // Fetch total deposits count
  const { data: totalDeposits, isLoading: isLoadingDeposits } = useReadContract({
    address: vaultAddress,
    abi: BitFluxVaultABI,
    functionName: "getTotalDeposits",
    query: {
      refetchInterval: REFETCH_INTERVALS.GLOBAL_STATS,
    },
  })

  // Fetch total matured deposits count
  const { data: totalMatured, isLoading: isLoadingMatured } = useReadContract({
    address: vaultAddress,
    abi: BitFluxVaultABI,
    functionName: "getTotalMaturedDeposits",
    query: {
      refetchInterval: REFETCH_INTERVALS.GLOBAL_STATS,
    },
  })

  // Fetch total active deposits count
  const { data: totalActive, isLoading: isLoadingActive } = useReadContract({
    address: vaultAddress,
    abi: BitFluxVaultABI,
    functionName: "totalActiveDeposits",
    query: {
      refetchInterval: REFETCH_INTERVALS.GLOBAL_STATS,
    },
  })

  // Fetch total withdrawn amount
  const { data: totalWithdrawn, isLoading: isLoadingWithdrawn } = useReadContract({
    address: vaultAddress,
    abi: BitFluxVaultABI,
    functionName: "totalWithdrawn",
    query: {
      refetchInterval: REFETCH_INTERVALS.GLOBAL_STATS,
    },
  })

  const stats: GlobalStats = {
    totalValueLocked: tvl || 0n,
    totalUsers: totalUsers || 0n,
    totalDeposits: totalDeposits || 0n,
    totalMaturedDeposits: totalMatured || 0n,
    activeDeposits: totalActive || 0n,
    totalWithdrawn: totalWithdrawn || 0n,
  }

  const isLoading =
    isLoadingTVL ||
    isLoadingUsers ||
    isLoadingDeposits ||
    isLoadingMatured ||
    isLoadingActive ||
    isLoadingWithdrawn

  // Formatted versions for display
  const formatted = {
    tvl: formatUSDC(stats.totalValueLocked),
    totalUsers: Number(stats.totalUsers).toLocaleString(),
    totalDeposits: Number(stats.totalDeposits).toLocaleString(),
    totalMatured: Number(stats.totalMaturedDeposits).toLocaleString(),
    activeDeposits: Number(stats.activeDeposits).toLocaleString(),
    totalWithdrawn: formatUSDC(stats.totalWithdrawn),
  }

  return {
    stats,
    formatted,
    isLoading,
  }
}

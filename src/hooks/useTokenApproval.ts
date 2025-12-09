import { useState } from "react"
import {
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
  useAccount,
} from "wagmi"
import { getContractAddress } from "@/contracts/addresses"
import { USDTABI } from "@/contracts/abis/USDTABI"
import { parseUSDT } from "@/lib/constants"
import { toast } from "sonner"
import { isUserRejection, formatErrorForToast } from "@/lib/errorHandling"

const MAX_UINT256 = 2n ** 256n - 1n

/**
 * Hook to handle USDT token approval for the vault contract
 * Checks allowance and provides approve function
 */
export function useTokenApproval() {
  const { address } = useAccount()
  const usdtAddress = getContractAddress("usdt")
  const vaultAddress = getContractAddress("vault")
  const [isApproving, setIsApproving] = useState(false)

  // Check current allowance
  const {
    data: allowance,
    isLoading: isLoadingAllowance,
    refetch: refetchAllowance,
  } = useReadContract({
    address: usdtAddress,
    abi: USDTABI,
    functionName: "allowance",
    args: address ? [address, vaultAddress] : undefined,
    query: {
      enabled: !!address,
    },
  })

  const {
    writeContract,
    data: hash,
    error: writeError,
    isPending: isWritePending,
  } = useWriteContract()

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  })

  /**
   * Check if user has sufficient allowance for a given amount
   */
  const hasAllowance = (amountUSDT: string | number): boolean => {
    if (!allowance) return false
    const amount = parseUSDT(amountUSDT)
    return allowance >= amount
  }

  /**
   * Approve USDT spending for the vault contract
   * @param amountUSDT - Amount to approve (optional, defaults to max uint256)
   */
  const approve = async (amountUSDT?: string | number) => {
    try {
      setIsApproving(true)

      if (!address) {
        throw new Error("Wallet not connected")
      }

      const amount = amountUSDT ? parseUSDT(amountUSDT) : MAX_UINT256

      writeContract(
        {
          address: usdtAddress,
          abi: USDTABI,
          functionName: "approve",
          args: [vaultAddress, amount],
        } as unknown as Parameters<typeof writeContract>[0],
        {
          onSuccess: (hash) => {
            toast.loading("Approving USDT...", { id: hash })
          },
          onError: (error) => {
            // Only show toast if not a user rejection (less intrusive)
            if (!isUserRejection(error)) {
              toast.error(formatErrorForToast(error))
            }
            setIsApproving(false)
          },
        }
      )
    } catch (error: unknown) {
      // Only show toast if not a user rejection
      if (!isUserRejection(error)) {
        toast.error(formatErrorForToast(error))
      }
      setIsApproving(false)
    }
  }

  // Handle successful approval
  if (isSuccess && isApproving) {
    setIsApproving(false)
    toast.success("USDT approved successfully!", { id: hash })
    refetchAllowance()
  }

  const isLoading = isLoadingAllowance || isWritePending || isConfirming

  return {
    allowance: allowance || 0n,
    hasAllowance,
    approve,
    isLoading,
    isApproving: isWritePending || isConfirming,
    isSuccess,
    error: writeError,
    hash,
    refetchAllowance,
  }
}

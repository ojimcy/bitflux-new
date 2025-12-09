import { useState } from "react"
import { useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi"
import { getContractAddress } from "@/contracts/addresses"
import { BitFluxVaultABI } from "@/contracts/abis/BitFluxVaultABI"
import type { WithdrawalTransactionState } from "@/types/contract"
import { toast } from "sonner"
import { parseTransactionError, isUserRejection, formatErrorForToast } from "@/lib/errorHandling"

/**
 * Hook to handle single deposit withdrawal
 */
export function useWithdraw() {
  const { address } = useAccount()
  const vaultAddress = getContractAddress("vault")
  const [txState, setTxState] = useState<WithdrawalTransactionState>({
    status: "idle",
  })

  const {
    writeContract,
    data: hash,
    error: writeError,
    isPending: isWritePending,
  } = useWriteContract()

  const {
    isLoading: isConfirming,
    isSuccess,
    error: confirmError,
  } = useWaitForTransactionReceipt({
    hash,
  })

  const withdraw = async (depositId: bigint) => {
    try {
      setTxState({ status: "preparing" })

      if (!address) {
        throw new Error("Wallet not connected")
      }

      setTxState({ status: "pending", depositIds: [depositId] })

      writeContract(
        {
          address: vaultAddress,
          abi: BitFluxVaultABI,
          functionName: "withdraw",
          args: [depositId],
        } as unknown as Parameters<typeof writeContract>[0],
        {
          onSuccess: (hash) => {
            setTxState({
              status: "confirming",
              hash,
              depositIds: [depositId],
            })
            toast.loading("Confirming withdrawal...", { id: hash })
          },
          onError: (error) => {
            const parsed = parseTransactionError(error)
            setTxState({ status: "error", error: parsed.message })

            // Only show toast if not a user rejection
            if (!isUserRejection(error)) {
              toast.error(formatErrorForToast(error))
            }
          },
        }
      )
    } catch (error: unknown) {
      const parsed = parseTransactionError(error)
      setTxState({ status: "error", error: parsed.message })

      // Only show toast if not a user rejection
      if (!isUserRejection(error)) {
        toast.error(formatErrorForToast(error))
      }
    }
  }

  // Update state when transaction is confirmed
  if (isSuccess && txState.status !== "success") {
    setTxState({ ...txState, status: "success" })
    toast.success("Withdrawal successful!", { id: hash })
  }

  if (confirmError && txState.status !== "error") {
    const parsed = parseTransactionError(confirmError)
    setTxState({ status: "error", error: parsed.message })
    toast.error(formatErrorForToast(confirmError), { id: hash })
  }

  const reset = () => {
    setTxState({ status: "idle" })
  }

  return {
    withdraw,
    txState,
    hash,
    isLoading: isWritePending || isConfirming,
    isSuccess,
    error: writeError || confirmError,
    reset,
  }
}

/**
 * Hook to handle batch withdrawal of multiple deposits
 */
export function useWithdrawBatch() {
  const { address } = useAccount()
  const vaultAddress = getContractAddress("vault")
  const [txState, setTxState] = useState<WithdrawalTransactionState>({
    status: "idle",
  })

  const {
    writeContract,
    data: hash,
    error: writeError,
    isPending: isWritePending,
  } = useWriteContract()

  const {
    isLoading: isConfirming,
    isSuccess,
    error: confirmError,
  } = useWaitForTransactionReceipt({
    hash,
  })

  const withdrawBatch = async (depositIds: bigint[]) => {
    try {
      setTxState({ status: "preparing" })

      if (!address) {
        throw new Error("Wallet not connected")
      }

      if (depositIds.length === 0) {
        throw new Error("No deposits selected")
      }

      setTxState({ status: "pending", depositIds })

      writeContract(
        {
          address: vaultAddress,
          abi: BitFluxVaultABI,
          functionName: "withdrawBatch",
          args: [depositIds],
        } as unknown as Parameters<typeof writeContract>[0],
        {
          onSuccess: (hash) => {
            setTxState({
              status: "confirming",
              hash,
              depositIds,
            })
            toast.loading(`Confirming withdrawal of ${depositIds.length} deposits...`, {
              id: hash,
            })
          },
          onError: (error) => {
            const parsed = parseTransactionError(error)
            setTxState({ status: "error", error: parsed.message })

            // Only show toast if not a user rejection
            if (!isUserRejection(error)) {
              toast.error(formatErrorForToast(error))
            }
          },
        }
      )
    } catch (error: unknown) {
      const parsed = parseTransactionError(error)
      setTxState({ status: "error", error: parsed.message })

      // Only show toast if not a user rejection
      if (!isUserRejection(error)) {
        toast.error(formatErrorForToast(error))
      }
    }
  }

  // Update state when transaction is confirmed
  if (isSuccess && txState.status !== "success") {
    setTxState({ ...txState, status: "success" })
    toast.success(
      `Successfully withdrew ${txState.depositIds?.length || 0} deposits!`,
      { id: hash }
    )
  }

  if (confirmError && txState.status !== "error") {
    const parsed = parseTransactionError(confirmError)
    setTxState({ status: "error", error: parsed.message })
    toast.error(formatErrorForToast(confirmError), { id: hash })
  }

  const reset = () => {
    setTxState({ status: "idle" })
  }

  return {
    withdrawBatch,
    txState,
    hash,
    isLoading: isWritePending || isConfirming,
    isSuccess,
    error: writeError || confirmError,
    reset,
  }
}

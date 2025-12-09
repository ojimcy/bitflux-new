import { useState } from "react";
import {
  useWriteContract,
  useWaitForTransactionReceipt,
  useAccount,
} from "wagmi";
import { getContractAddress } from "@/contracts/addresses";
import { BitFluxVaultABI } from "@/contracts/abis/BitFluxVaultABI";
import { parseBNB, parseUSDC } from "@/lib/constants";
import type { DepositTransactionState } from "@/types/contract";
import { toast } from "sonner";
import {
  parseTransactionError,
  isUserRejection,
  formatErrorForToast,
} from "@/lib/errorHandling";
import { apiClient } from "@/lib/api-client";
import { parseUnits } from "viem";

const ZERO_ADDRESS =
  "0x0000000000000000000000000000000000000000" as `0x${string}`;

// ERC20 ABI for transfer function
const ERC20_TRANSFER_ABI = [
  {
    inputs: [],
    payable: false,
    stateMutability: "nonpayable",
    type: "constructor",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "owner",
        type: "address",
      },
      {
        indexed: true,
        internalType: "address",
        name: "spender",
        type: "address",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "value",
        type: "uint256",
      },
    ],
    name: "Approval",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "previousOwner",
        type: "address",
      },
      {
        indexed: true,
        internalType: "address",
        name: "newOwner",
        type: "address",
      },
    ],
    name: "OwnershipTransferred",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "from", type: "address" },
      { indexed: true, internalType: "address", name: "to", type: "address" },
      {
        indexed: false,
        internalType: "uint256",
        name: "value",
        type: "uint256",
      },
    ],
    name: "Transfer",
    type: "event",
  },
  {
    constant: true,
    inputs: [],
    name: "_decimals",
    outputs: [{ internalType: "uint8", name: "", type: "uint8" }],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: true,
    inputs: [],
    name: "_name",
    outputs: [{ internalType: "string", name: "", type: "string" }],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: true,
    inputs: [],
    name: "_symbol",
    outputs: [{ internalType: "string", name: "", type: "string" }],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: true,
    inputs: [
      { internalType: "address", name: "owner", type: "address" },
      { internalType: "address", name: "spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: false,
    inputs: [
      { internalType: "address", name: "spender", type: "address" },
      { internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    payable: false,
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    constant: true,
    inputs: [{ internalType: "address", name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: false,
    inputs: [{ internalType: "uint256", name: "amount", type: "uint256" }],
    name: "burn",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    payable: false,
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    constant: true,
    inputs: [],
    name: "decimals",
    outputs: [{ internalType: "uint8", name: "", type: "uint8" }],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: false,
    inputs: [
      { internalType: "address", name: "spender", type: "address" },
      { internalType: "uint256", name: "subtractedValue", type: "uint256" },
    ],
    name: "decreaseAllowance",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    payable: false,
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    constant: true,
    inputs: [],
    name: "getOwner",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: false,
    inputs: [
      { internalType: "address", name: "spender", type: "address" },
      { internalType: "uint256", name: "addedValue", type: "uint256" },
    ],
    name: "increaseAllowance",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    payable: false,
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    constant: false,
    inputs: [{ internalType: "uint256", name: "amount", type: "uint256" }],
    name: "mint",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    payable: false,
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    constant: true,
    inputs: [],
    name: "name",
    outputs: [{ internalType: "string", name: "", type: "string" }],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: true,
    inputs: [],
    name: "owner",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: false,
    inputs: [],
    name: "renounceOwnership",
    outputs: [],
    payable: false,
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    constant: true,
    inputs: [],
    name: "symbol",
    outputs: [{ internalType: "string", name: "", type: "string" }],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: true,
    inputs: [],
    name: "totalSupply",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: false,
    inputs: [
      { internalType: "address", name: "recipient", type: "address" },
      { internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "transfer",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    payable: false,
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    constant: false,
    inputs: [
      { internalType: "address", name: "sender", type: "address" },
      { internalType: "address", name: "recipient", type: "address" },
      { internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "transferFrom",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    payable: false,
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    constant: false,
    inputs: [{ internalType: "address", name: "newOwner", type: "address" }],
    name: "transferOwnership",
    outputs: [],
    payable: false,
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

/**
 * Hook to handle BNB deposits
 */
export function useDepositBNB() {
  const { address } = useAccount();
  const vaultAddress = getContractAddress("vault");
  const [txState, setTxState] = useState<DepositTransactionState>({
    status: "idle",
  });

  const {
    writeContract,
    data: hash,
    error: writeError,
    isPending: isWritePending,
  } = useWriteContract();

  const {
    isLoading: isConfirming,
    isSuccess,
    error: confirmError,
  } = useWaitForTransactionReceipt({
    hash,
  });

  const deposit = async (
    amountBNB: string | number,
    plan: number,
    referrer?: `0x${string}`,
  ) => {
    try {
      setTxState({ status: "preparing" });

      if (!address) {
        throw new Error("Wallet not connected");
      }

      const amount = parseBNB(amountBNB);
      const referrerAddress = referrer || ZERO_ADDRESS;

      setTxState({ status: "pending" });

      writeContract(
        {
          address: vaultAddress,
          abi: BitFluxVaultABI,
          functionName: "depositBNB",
          args: [plan, referrerAddress],
          value: amount,
        } as unknown as Parameters<typeof writeContract>[0],
        {
          onSuccess: (hash) => {
            setTxState({
              status: "confirming",
              hash,
              amount,
              plan,
            });
            toast.loading("Confirming transaction...", { id: hash });
          },
          onError: (error) => {
            const parsed = parseTransactionError(error);
            setTxState({ status: "error", error: parsed.message });

            // Only show toast if not a user rejection (less intrusive)
            if (!isUserRejection(error)) {
              toast.error(formatErrorForToast(error));
            }
          },
        },
      );
    } catch (error: unknown) {
      const parsed = parseTransactionError(error);
      setTxState({ status: "error", error: parsed.message });

      // Only show toast if not a user rejection
      if (!isUserRejection(error)) {
        toast.error(formatErrorForToast(error));
      }
    }
  };

  // Update state when transaction is confirmed
  if (isSuccess && txState.status !== "success") {
    setTxState({ ...txState, status: "success" });
    toast.success("Deposit successful!", { id: hash });
  }

  if (confirmError && txState.status !== "error") {
    const parsed = parseTransactionError(confirmError);
    setTxState({ status: "error", error: parsed.message });
    toast.error(formatErrorForToast(confirmError), { id: hash });
  }

  const reset = () => {
    setTxState({ status: "idle" });
  };

  return {
    deposit,
    txState,
    hash,
    isLoading: isWritePending || isConfirming,
    isSuccess,
    error: writeError || confirmError,
    reset,
  };
}

/**
 * Hook to handle USDC deposits
 * Note: Requires USDC approval first
 */
export function useDepositUSDC() {
  const { address } = useAccount();
  const vaultAddress = getContractAddress("vault");
  const [txState, setTxState] = useState<DepositTransactionState>({
    status: "idle",
  });

  const {
    writeContract,
    data: hash,
    error: writeError,
    isPending: isWritePending,
  } = useWriteContract();

  const {
    isLoading: isConfirming,
    isSuccess,
    error: confirmError,
  } = useWaitForTransactionReceipt({
    hash,
  });

  const deposit = async (
    amountUSDC: string | number,
    plan: number,
    referrer?: `0x${string}`,
  ) => {
    try {
      setTxState({ status: "preparing" });

      if (!address) {
        throw new Error("Wallet not connected");
      }

      const amount = parseUSDC(amountUSDC);
      const referrerAddress = referrer || ZERO_ADDRESS;

      setTxState({ status: "pending" });

      writeContract(
        {
          address: vaultAddress,
          abi: BitFluxVaultABI,
          functionName: "depositUSDC",
          args: [amount, plan, referrerAddress],
        } as unknown as Parameters<typeof writeContract>[0],
        {
          onSuccess: (hash) => {
            setTxState({
              status: "confirming",
              hash,
              amount,
              plan,
            });
            toast.loading("Confirming transaction...", { id: hash });
          },
          onError: (error) => {
            const parsed = parseTransactionError(error);
            setTxState({ status: "error", error: parsed.message });

            // Only show toast if not a user rejection (less intrusive)
            if (!isUserRejection(error)) {
              toast.error(formatErrorForToast(error));
            }
          },
        },
      );
    } catch (error: unknown) {
      const parsed = parseTransactionError(error);
      setTxState({ status: "error", error: parsed.message });

      // Only show toast if not a user rejection
      if (!isUserRejection(error)) {
        toast.error(formatErrorForToast(error));
      }
    }
  };

  // Update state when transaction is confirmed
  if (isSuccess && txState.status !== "success") {
    setTxState({ ...txState, status: "success" });
    toast.success("Deposit successful!", { id: hash });
  }

  if (confirmError && txState.status !== "error") {
    const parsed = parseTransactionError(confirmError);
    setTxState({ status: "error", error: parsed.message });
    toast.error(formatErrorForToast(confirmError), { id: hash });
  }

  const reset = () => {
    setTxState({ status: "idle" });
  };

  return {
    deposit,
    txState,
    hash,
    isLoading: isWritePending || isConfirming,
    isSuccess,
    error: writeError || confirmError,
    reset,
  };
}

/**
 * Hook to handle USDT transfer to Bitflux contract + backend submission
 * This is the new flow: transfer USDT → submit tx_hash to backend
 */
export function useDepositUSDT() {
  const { address } = useAccount();
  const bitfluxContractAddress = getContractAddress("vault"); // Bitflux contract (same as vault)
  const usdtAddress = getContractAddress("usdt");

  const [txState, setTxState] = useState<DepositTransactionState>({
    status: "idle",
  });
  const [backendSubmitted, setBackendSubmitted] = useState(false);

  const {
    writeContract,
    data: hash,
    error: writeError,
    isPending: isWritePending,
  } = useWriteContract();

  const {
    isLoading: isConfirming,
    isSuccess: isTxSuccess,
    error: confirmError,
  } = useWaitForTransactionReceipt({
    hash,
  });

  const deposit = async (
    amountUSDT: string | number,
    planDays: number, // 1, 8, or 28
  ) => {
    try {
      setTxState({ status: "preparing" });
      setBackendSubmitted(false);

      if (!address) {
        throw new Error("Wallet not connected");
      }

      // Parse USDT amount (18 decimals)
      const amount =
        typeof amountUSDT === "string"
          ? parseUnits(amountUSDT, 18)
          : parseUnits(amountUSDT.toString(), 18);

      setTxState({ status: "pending" });
      console.log("USDT address: ", usdtAddress);

      // Transfer USDT to Bitflux contract
      writeContract(
        {
          address: usdtAddress,
          abi: ERC20_TRANSFER_ABI,
          functionName: "transfer",
          args: [bitfluxContractAddress, amount],
        } as unknown as Parameters<typeof writeContract>[0],
        {
          onSuccess: (txHash) => {
            setTxState({
              status: "confirming",
              hash: txHash,
              amount,
              plan: planDays,
            });
            toast.loading("Confirming transfer...", { id: txHash });
          },
          onError: (error) => {
            const parsed = parseTransactionError(error);
            setTxState({ status: "error", error: parsed.message });

            if (!isUserRejection(error)) {
              toast.error(formatErrorForToast(error));
            }
          },
        },
      );
    } catch (error: unknown) {
      const parsed = parseTransactionError(error);
      setTxState({ status: "error", error: parsed.message });

      if (!isUserRejection(error)) {
        toast.error(formatErrorForToast(error));
      }
    }
  };

  // Submit to backend after successful transaction
  const submitToBackend = async (txHash: string, planDays: number) => {
    try {
      // Dismiss the "Confirming transfer..." toast first
      toast.dismiss(txHash);

      toast.loading("Registering investment...", { id: `backend-${txHash}` });

      await apiClient.submitInvestment({
        tx_hash: txHash,
        plan_days: planDays,
      });

      setBackendSubmitted(true);
      setTxState((prev) => ({ ...prev, status: "success" }));

      toast.success("Investment registered successfully!", {
        id: `backend-${txHash}`,
      });
    } catch (error) {
      console.error("Failed to submit to backend:", error);
      toast.dismiss(txHash); // Dismiss the confirming toast on error too
      setTxState({
        status: "error",
        error:
          "Transaction successful but failed to register with backend. Please contact support.",
      });
      toast.error("Failed to register investment", { id: `backend-${txHash}` });
    }
  };

  // Auto-submit to backend when transaction is confirmed
  if (
    isTxSuccess &&
    hash &&
    txState.plan &&
    !backendSubmitted &&
    txState.status !== "success"
  ) {
    submitToBackend(hash, txState.plan);
  }

  // Handle confirmation errors
  if (confirmError && txState.status !== "error") {
    const parsed = parseTransactionError(confirmError);
    setTxState({ status: "error", error: parsed.message });
    toast.error(formatErrorForToast(confirmError), { id: hash });
  }

  const resetUSDT = () => {
    setTxState({ status: "idle" });
    setBackendSubmitted(false);
  };

  return {
    deposit,
    txState,
    hash,
    isLoading: isWritePending || isConfirming,
    isSuccess: isTxSuccess && backendSubmitted,
    error: writeError || confirmError,
    reset: resetUSDT,
    backendSubmitted,
  };
}

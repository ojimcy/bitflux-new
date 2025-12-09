/**
 * Transaction error types and user-friendly messages
 */

export type TransactionErrorType =
  | "user_rejected"
  | "insufficient_funds"
  | "insufficient_allowance"
  | "network_error"
  | "contract_error"
  | "invalid_parameters"
  | "unknown_error";

export interface ParsedError {
  type: TransactionErrorType;
  message: string;
  technicalDetails?: string;
}

/**
 * Parse viem/wagmi errors and return user-friendly messages
 */
export function parseTransactionError(error: unknown): ParsedError {
  const errorMessage =
    error instanceof Error ? error.message : String(error || "Unknown error");

  // User rejected the transaction
  if (
    errorMessage.includes("User rejected") ||
    errorMessage.includes("User denied") ||
    errorMessage.includes("user rejected") ||
    errorMessage.includes("rejected the request") ||
    errorMessage.includes("User canceled")
  ) {
    return {
      type: "user_rejected",
      message: "Transaction was cancelled. Please try again when you're ready.",
      technicalDetails: errorMessage,
    };
  }

  // Insufficient funds
  if (
    errorMessage.toLowerCase().includes("insufficient funds") ||
    errorMessage.toLowerCase().includes("insufficient balance") ||
    errorMessage.includes("exceeds balance")
  ) {
    return {
      type: "insufficient_funds",
      message:
        "Insufficient funds in your wallet. Please add more funds or reduce the deposit amount.",
      technicalDetails: errorMessage,
    };
  }

  // Insufficient allowance (for ERC20 tokens)
  if (
    errorMessage.toLowerCase().includes("insufficient allowance") ||
    errorMessage.toLowerCase().includes("erc20: insufficient allowance") ||
    errorMessage.toLowerCase().includes("transfer amount exceeds allowance")
  ) {
    return {
      type: "insufficient_allowance",
      message:
        "Insufficient token allowance. Please approve the token spending first.",
      technicalDetails: errorMessage,
    };
  }

  // Network errors
  if (
    errorMessage.toLowerCase().includes("network") ||
    errorMessage.toLowerCase().includes("rpc") ||
    errorMessage.toLowerCase().includes("connection") ||
    errorMessage.toLowerCase().includes("timeout") ||
    errorMessage.toLowerCase().includes("failed to fetch")
  ) {
    return {
      type: "network_error",
      message:
        "Network error occurred. Please check your internet connection and try again.",
      technicalDetails: errorMessage,
    };
  }

  // Contract execution errors
  if (
    errorMessage.toLowerCase().includes("execution reverted") ||
    errorMessage.toLowerCase().includes("contract error") ||
    errorMessage.toLowerCase().includes("revert") ||
    errorMessage.includes("call_exception")
  ) {
    return {
      type: "contract_error",
      message:
        "Transaction failed. This could be due to contract conditions not being met. Please check the deposit requirements.",
      technicalDetails: errorMessage,
    };
  }

  // Invalid parameters
  if (
    errorMessage.toLowerCase().includes("invalid") ||
    errorMessage.toLowerCase().includes("out of range") ||
    errorMessage.toLowerCase().includes("underflow") ||
    errorMessage.toLowerCase().includes("overflow")
  ) {
    return {
      type: "invalid_parameters",
      message: "Invalid transaction parameters. Please check your input values.",
      technicalDetails: errorMessage,
    };
  }

  // Unknown error
  return {
    type: "unknown_error",
    message: "An unexpected error occurred. Please try again.",
    technicalDetails: errorMessage,
  };
}

/**
 * Get a short error message for display
 */
export function getShortErrorMessage(error: unknown): string {
  const parsed = parseTransactionError(error);
  return parsed.message;
}

/**
 * Check if error is a user rejection
 */
export function isUserRejection(error: unknown): boolean {
  const parsed = parseTransactionError(error);
  return parsed.type === "user_rejected";
}

/**
 * Format error for toast notification
 * Returns a shorter message suitable for toast
 */
export function formatErrorForToast(error: unknown): string {
  const parsed = parseTransactionError(error);

  switch (parsed.type) {
    case "user_rejected":
      return "Transaction cancelled";
    case "insufficient_funds":
      return "Insufficient funds";
    case "insufficient_allowance":
      return "Insufficient allowance";
    case "network_error":
      return "Network error";
    case "contract_error":
      return "Transaction failed";
    case "invalid_parameters":
      return "Invalid parameters";
    default:
      return "Transaction failed";
  }
}

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Check,
  ArrowRight,
  Loader2,
  XCircle,
  RefreshCcw,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { useAccount } from "wagmi";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useUserDeposits } from "@/hooks/useUserDeposits";
import { useWithdrawBatch } from "@/hooks/useWithdraw";
import { getTxExplorerUrl } from "@/lib/constants";
import { getCurrentNetwork } from "@/contracts/addresses";
import type { Investment } from "@/lib/api-client";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function Withdraw() {
  const { isConnected } = useAccount();
  const { maturedDeposits, isLoading: isLoadingDeposits, refetch: refetchDeposits } = useUserDeposits();
  const withdrawBatch = useWithdrawBatch();
  const [selectedDepositIds, setSelectedDepositIds] = useState<number[]>([]);

  // Format date from ISO string
  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString();
  };

  const toggleDeposit = (orderId: number) => {
    setSelectedDepositIds((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId]
    );
  };

  const toggleAll = () => {
    if (selectedDepositIds.length === maturedDeposits.length) {
      setSelectedDepositIds([]);
    } else {
      setSelectedDepositIds(maturedDeposits.map((d) => d.order_id));
    }
  };

  const totalPrincipal = selectedDepositIds.reduce((sum, orderId) => {
    const deposit = maturedDeposits.find((d) => d.order_id === orderId);
    return sum + (deposit ? deposit.amount : 0);
  }, 0);

  const totalReturns = selectedDepositIds.reduce((sum, orderId) => {
    const deposit = maturedDeposits.find((d) => d.order_id === orderId);
    const returns = deposit ? deposit.maturity_amount - deposit.amount : 0;
    return sum + returns;
  }, 0);

  const handleWithdraw = async () => {
    if (selectedDepositIds.length === 0) return;
    // Convert number[] to bigint[] for contract call
    const depositIdsBigInt = selectedDepositIds.map(id => BigInt(id));
    await withdrawBatch.withdrawBatch(depositIdsBigInt);
  };

  const handleRetry = () => {
    withdrawBatch.reset();
    handleWithdraw();
  };

  // Auto-refetch deposits after successful withdrawal
  useEffect(() => {
    if (withdrawBatch.isSuccess) {
      refetchDeposits();
      // Clear selection on next render
      setTimeout(() => setSelectedDepositIds([]), 0);
    }
  }, [withdrawBatch.isSuccess, refetchDeposits]);

  // Redirect to dashboard if not connected
  if (!isConnected) {
    return (
      <div className="w-full bg-background min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
          <p className="text-muted-foreground mb-8">
            Please connect your wallet to view and withdraw your deposits
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-12"
        >
          <motion.div variants={itemVariants}>
            <h1 className="text-4xl font-bold mb-2">Withdraw Matured Deposits</h1>
            <p className="text-muted-foreground">
              Select matured deposits to withdraw your principal and earnings
            </p>
          </motion.div>
        </motion.div>

        {/* Success Message */}
        {withdrawBatch.isSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-success/10 border border-success rounded-2xl p-6 mb-8 flex items-center gap-4"
          >
            <Check className="w-6 h-6 text-success flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-bold mb-1">Withdrawal Successful!</h3>
              <p className="text-sm text-muted-foreground">
                Your funds have been transferred to your wallet.
              </p>
            </div>
            {withdrawBatch.hash && (
              <a
                href={getTxExplorerUrl(withdrawBatch.hash, getCurrentNetwork())}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-primary hover:underline"
              >
                View transaction
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </motion.div>
        )}

        {/* Error Message */}
        {withdrawBatch.txState.status === "error" && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-destructive/10 border border-destructive/30 rounded-2xl p-6 mb-8"
          >
            <div className="flex items-start gap-3 mb-4">
              <XCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-bold mb-1 text-destructive">Withdrawal Failed</h3>
                <p className="text-sm text-muted-foreground">
                  {withdrawBatch.txState.error || "An unexpected error occurred"}
                </p>
              </div>
            </div>
            <Button
              onClick={handleRetry}
              variant="outline"
              size="sm"
              className="border-destructive text-destructive hover:bg-destructive/10"
            >
              <RefreshCcw className="w-3 h-3 mr-2" />
              Try Again
            </Button>
          </motion.div>
        )}

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="bg-card border border-border rounded-2xl p-6 shadow-lg mb-8"
        >
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedDepositIds.length === maturedDeposits.length && maturedDeposits.length > 0}
                      onCheckedChange={toggleAll}
                      disabled={isLoadingDeposits || withdrawBatch.isLoading}
                    />
                  </TableHead>
                  <TableHead>Deposit ID</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Principal</TableHead>
                  <TableHead>Returns</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Maturity Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingDeposits ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Loading deposits...</p>
                    </TableCell>
                  </TableRow>
                ) : maturedDeposits.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12">
                      <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                      <p className="text-muted-foreground font-medium mb-1">
                        No matured deposits available
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Your deposits will appear here once they reach maturity
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  maturedDeposits.map((deposit, idx) => {
                    const returns = deposit.maturity_amount - deposit.amount;
                    const planName = deposit.plan_days === 3 ? "Flexible" : deposit.plan_days === 8 ? "Standard" : "Premium";

                    return (
                      <motion.tr
                        key={deposit.order_id.toString()}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="border-border hover:bg-primary/5"
                      >
                        <TableCell>
                          <Checkbox
                            checked={selectedDepositIds.includes(deposit.order_id)}
                            onCheckedChange={() => toggleDeposit(deposit.order_id)}
                            disabled={withdrawBatch.isLoading}
                          />
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          #{deposit.order_id}
                        </TableCell>
                        <TableCell className="font-semibold">
                          {planName}
                        </TableCell>
                        <TableCell className="font-semibold">
                          ${deposit.amount.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-success font-semibold">
                          +${returns.toFixed(2)}
                        </TableCell>
                        <TableCell className="font-bold">
                          ${deposit.maturity_amount.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(deposit.matures_at)}
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-success text-success-foreground rounded-lg">
                            Matured
                          </Badge>
                        </TableCell>
                      </motion.tr>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </motion.div>

        {/* Summary */}
        {maturedDeposits.length > 0 && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid md:grid-cols-3 gap-6 mb-8"
          >
            <motion.div
              variants={itemVariants}
              className="bg-card border border-border rounded-2xl p-6"
            >
              <p className="text-sm text-muted-foreground mb-2">Total Principal</p>
              <p className="text-3xl font-bold text-foreground">${totalPrincipal.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {selectedDepositIds.length} deposit{selectedDepositIds.length !== 1 ? "s" : ""} selected
              </p>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="bg-card border border-border rounded-2xl p-6"
            >
              <p className="text-sm text-muted-foreground mb-2">Earned Returns</p>
              <p className="text-3xl font-bold text-success">${totalReturns.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground mt-2">Your earnings</p>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/30 rounded-2xl p-6"
            >
              <p className="text-sm text-muted-foreground mb-2">Total Withdrawal</p>
              <p className="text-3xl font-bold text-primary">
                ${(totalPrincipal + totalReturns).toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground mt-2">Principal + Returns</p>
            </motion.div>
          </motion.div>
        )}

        {/* Action Button */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="flex gap-4"
        >
          <Button
            variant="outline"
            size="lg"
            className="rounded-xl border-primary text-primary flex-1"
            onClick={() => setSelectedDepositIds([])}
            disabled={withdrawBatch.isLoading || selectedDepositIds.length === 0}
          >
            Clear Selection
          </Button>
          <Button
            size="lg"
            onClick={handleWithdraw}
            disabled={selectedDepositIds.length === 0 || withdrawBatch.isLoading}
            className="rounded-xl flex-1"
          >
            {withdrawBatch.isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {withdrawBatch.txState.status === "preparing"
                  ? "Preparing..."
                  : withdrawBatch.txState.status === "pending"
                  ? "Confirm in wallet..."
                  : "Confirming..."}
              </>
            ) : (
              <>
                Withdraw Selected
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

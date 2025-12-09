import { useState } from "react";
import { motion } from "framer-motion";
import { useAccount, useBalance } from "wagmi";
import { formatUnits, parseUnits } from "viem";
import { DollarSign, TrendingUp, Wallet, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DEPOSIT_PLANS } from "@/utils/mockData";
import { getContractAddress } from "@/contracts/addresses";
import { useDepositUSDT } from "@/hooks/useDeposit";

export function QuickDepositCard() {
  const { address } = useAccount();
  const [amount, setAmount] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  // Get USDT balance (fetch only on mount, no auto-refetch)
  const usdtAddress = getContractAddress("usdt");
  const { data: usdtBalance, refetch: refetchBalance } = useBalance({
    address: address,
    token: usdtAddress,
    query: {
      enabled: !!address,
      refetchInterval: false, // Disable automatic refetching
      refetchOnWindowFocus: false, // Disable refetch on window focus
    },
  });

  // Deposit hook
  const depositUSDT = useDepositUSDT();

  const handleMaxClick = () => {
    if (usdtBalance) {
      const formatted = formatUnits(usdtBalance.value, usdtBalance.decimals);
      setAmount(formatted);
    }
  };

  const calculateReturns = () => {
    if (!amount || !selectedPlan) return null;

    const plan = DEPOSIT_PLANS.find((p) => p.id === selectedPlan);
    if (!plan) return null;

    const depositAmount = parseFloat(amount);
    if (isNaN(depositAmount)) return null;

    const returns = depositAmount * (plan.returnRate / 100);
    const total = depositAmount + returns;

    return {
      principal: depositAmount,
      returns,
      total,
      duration: plan.duration,
      rate: plan.returnRate,
    };
  };

  const returns = calculateReturns();

  const handleDeposit = async () => {
    if (!selectedPlan || !amount) return;

    const plan = DEPOSIT_PLANS.find((p) => p.id === selectedPlan);
    if (!plan) return;

    // Map plan ID to plan_days for backend
    const planDaysMap: Record<string, number> = {
      flexible: 3,   // 3 days
      standard: 8,   // 8 days
      premium: 28,   // 28 days
    };

    const planDays = planDaysMap[selectedPlan];

    // Execute USDT transfer and backend submission
    await depositUSDT.deposit(amount, planDays);
  };

  const handleReset = () => {
    setAmount("");
    setSelectedPlan(null);
    depositUSDT.reset();
  };

  const isValidDeposit = () => {
    if (!amount || !selectedPlan) return false;
    const depositAmount = parseFloat(amount);
    if (isNaN(depositAmount)) return false;

    const plan = DEPOSIT_PLANS.find((p) => p.id === selectedPlan);
    if (!plan) return false;

    return depositAmount >= plan.minDeposit;
  };

  // Determine button state
  const getButtonText = () => {
    if (depositUSDT.txState.status === "success") {
      return "Deposit Successful!";
    }

    if (depositUSDT.txState.status === "confirming" && !depositUSDT.backendSubmitted) {
      return "Confirming & Registering...";
    }

    if (depositUSDT.txState.status === "pending") {
      return "Transferring...";
    }

    if (!amount || parseFloat(amount) === 0) {
      return "Enter Amount";
    }

    if (!selectedPlan) {
      return "Select Duration";
    }

    return "Deposit Now";
  };

  const isProcessing =
    depositUSDT.txState.status === "pending" ||
    depositUSDT.txState.status === "confirming";

  const hasError = depositUSDT.txState.status === "error";

  const isSuccess = depositUSDT.txState.status === "success" && depositUSDT.backendSubmitted;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <Card className="bg-gradient-to-br from-primary/5 via-background to-background border-2 border-primary/20 shadow-xl">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                <DollarSign className="w-6 h-6 text-primary" />
                Quick Deposit
              </CardTitle>
              <CardDescription className="mt-2">
                Deposit USDT and start earning fixed returns instantly
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {isSuccess ? (
            // Success State
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8 space-y-4"
            >
              <CheckCircle2 className="w-16 h-16 text-success mx-auto" />
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  Deposit Successful!
                </h3>
                <p className="text-muted-foreground">
                  Your funds have been deposited and are now earning returns
                </p>
              </div>
              <Button onClick={handleReset} variant="outline" size="lg">
                Make Another Deposit
              </Button>
            </motion.div>
          ) : (
            <>
              {/* Amount Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Amount (USDT)
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      type="number"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="pr-20 h-12 text-lg"
                      min="1"
                      step="0.01"
                      disabled={isProcessing}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleMaxClick}
                      disabled={isProcessing}
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-8 text-xs font-semibold text-primary hover:text-primary/80"
                    >
                      <Wallet className="w-3 h-3 mr-1" />
                      MAX
                    </Button>
                  </div>
                </div>
                {usdtBalance && (
                  <p className="text-xs text-muted-foreground">
                    Balance: {parseFloat(formatUnits(usdtBalance.value, usdtBalance.decimals)).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 6,
                    })} USDT
                  </p>
                )}
              </div>

              {/* Plan Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Select Duration
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {DEPOSIT_PLANS.map((plan) => (
                    <Button
                      key={plan.id}
                      variant={selectedPlan === plan.id ? "default" : "outline"}
                      onClick={() => setSelectedPlan(plan.id)}
                      disabled={isProcessing}
                      className={`h-auto flex-col gap-1 py-4 relative ${
                        selectedPlan === plan.id
                          ? "bg-primary text-primary-foreground border-primary shadow-lg"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      {plan.badge && (
                        <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs px-2 py-0.5 rounded-full font-semibold">
                          {plan.badge}
                        </span>
                      )}
                      <span className="text-lg font-bold">{plan.duration}d</span>
                      <span className="text-sm opacity-90">{plan.returnRate}%</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Returns Preview */}
              {returns && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="bg-primary/10 rounded-xl p-4 space-y-2 border border-primary/20"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp className="w-4 h-4 text-success" />
                    <span className="text-sm font-semibold text-foreground">
                      Returns Breakdown
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Principal</p>
                      <p className="font-semibold text-foreground">
                        ${returns.principal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Returns ({returns.rate}%)</p>
                      <p className="font-semibold text-success">
                        +${returns.returns.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="col-span-2 pt-2 border-t border-border/50">
                      <p className="text-muted-foreground">Total After {returns.duration} days</p>
                      <p className="text-lg font-bold text-primary">
                        ${returns.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Error Display */}
              {hasError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="bg-destructive/10 rounded-xl p-4 border border-destructive/20"
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-destructive mb-1">
                        Deposit Failed
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {depositUSDT.txState.error || "Please try again"}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Submit Button */}
              <Button
                onClick={handleDeposit}
                disabled={!isValidDeposit() || isProcessing || isSuccess}
                size="lg"
                className="w-full h-12 text-base font-semibold"
              >
                {isProcessing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {getButtonText()}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Minimum deposit: $1 USDT • No maximum limit
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

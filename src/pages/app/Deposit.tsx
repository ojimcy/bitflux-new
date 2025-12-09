import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAccount, useBalance } from "wagmi";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ChevronRight,
  DollarSign,
  ExternalLink,
  Loader2,
  AlertCircle,
  XCircle,
  RefreshCcw,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { usePlanConfig } from "@/hooks/usePlanConfig";
import { useDepositBNB, useDepositUSDC } from "@/hooks/useDeposit";
import { useTokenApproval } from "@/hooks/useTokenApproval";
import { getContractAddress, getCurrentNetwork } from "@/contracts/addresses";
import { getTxExplorerUrl } from "@/lib/constants";
import { formatUnits, isAddress } from "viem";

type Step = "plan" | "details" | "approval" | "referral" | "review" | "success";

interface DepositData {
  plan: number; // Changed from string to number (plan ID)
  amount: string;
  asset: "BNB" | "USDC";
  referralAddress: string; // Changed from referralCode to referralAddress
  riskAcknowledged: boolean;
}

// Helper function to format USDC amounts with appropriate decimal places
function formatUSDCAmount(amount: number): string {
  if (amount === 0) return "0.00";
  if (amount >= 100) return amount.toFixed(2);
  if (amount >= 1) return amount.toFixed(4);
  if (amount >= 0.01) return amount.toFixed(4);
  return amount.toFixed(6);
}

function Confetti() {
  const [confettiPieces] = useState(() =>
    Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      rotate: Math.random() * 360,
      rotateEnd: Math.random() * 360 + 360,
      duration: 2 + Math.random() * 1,
    }))
  );

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {confettiPieces.map((piece) => (
        <motion.div
          key={piece.id}
          initial={{
            opacity: 1,
            y: -10,
            x: piece.x,
            rotate: piece.rotate,
          }}
          animate={{
            opacity: 0,
            y: window.innerHeight + 10,
            rotate: piece.rotateEnd,
          }}
          transition={{
            duration: piece.duration,
            ease: "easeIn" as const,
          }}
          className="absolute w-2 h-2 bg-primary rounded-full"
        />
      ))}
    </div>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.3 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
} as const;

export default function Deposit() {
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  const [step, setStep] = useState<Step>("plan");
  const [showConfetti, setShowConfetti] = useState(false);

  const [depositData, setDepositData] = useState<DepositData>({
    plan: -1,
    amount: "",
    asset: "BNB",
    referralAddress: "",
    riskAcknowledged: false,
  });

  // Fetch plan configuration from contract
  const { plans, getPlan, isLoading: isLoadingPlans } = usePlanConfig();
  const selectedPlan = getPlan(depositData.plan);

  // Get wallet balances (fetch only on mount, no auto-refetch)
  const usdtAddress = getContractAddress("usdt");
  const { data: bnbBalance } = useBalance({
    address,
    query: {
      enabled: !!address,
      refetchInterval: false, // Disable automatic refetching
      refetchOnWindowFocus: false, // Disable refetch on window focus
    },
  });
  const { data: usdtBalance } = useBalance({
    address,
    token: usdtAddress,
    query: {
      enabled: !!address,
      refetchInterval: false, // Disable automatic refetching
      refetchOnWindowFocus: false, // Disable refetch on window focus
    },
  });

  // Deposit hooks
  const depositBNB = useDepositBNB();
  const depositUSDC = useDepositUSDC();
  const tokenApproval = useTokenApproval();

  // Get the active deposit hook based on selected asset
  const activeDeposit = depositData.asset === "BNB" ? depositBNB : depositUSDC;

  // Check if user needs to approve USDC
  const needsApproval =
    depositData.asset === "USDC" &&
    depositData.amount &&
    !tokenApproval.hasAllowance(depositData.amount);

  const handleStepChange = useCallback((newStep: Step) => {
    setStep((currentStep) => {
      if (newStep !== currentStep) {
        // Reset errors when moving between steps
        if (activeDeposit.txState.status === "error") {
          activeDeposit.reset();
        }
        return newStep;
      }
      return currentStep;
    });
  }, [activeDeposit]);

  const handleRetry = () => {
    // Reset error state and retry
    activeDeposit.reset();
    handleNext();
  };

  const handleNext = async () => {
    if (!isConnected) {
      return;
    }

    if (step === "plan") {
      if (depositData.plan >= 0) {
        handleStepChange("details");
      }
    } else if (step === "details") {
      if (depositData.amount && parseFloat(depositData.amount) > 0) {
        // Check if USDC needs approval
        if (needsApproval) {
          handleStepChange("approval");
        } else {
          handleStepChange("referral");
        }
      }
    } else if (step === "approval") {
      // Approval step - wait for approval to complete
      if (!needsApproval) {
        handleStepChange("referral");
      }
    } else if (step === "referral") {
      handleStepChange("review");
    } else if (step === "review") {
      // Execute the deposit
      try {
        const referrer = depositData.referralAddress || undefined;

        if (depositData.asset === "BNB") {
          await depositBNB.deposit(
            depositData.amount,
            depositData.plan,
            referrer as `0x${string}` | undefined
          );
        } else {
          await depositUSDC.deposit(
            depositData.amount,
            depositData.plan,
            referrer as `0x${string}` | undefined
          );
        }
      } catch (error) {
        console.error("Deposit error:", error);
      }
    }
  };

  const handleApprove = async () => {
    if (depositData.amount) {
      await tokenApproval.approve(depositData.amount);
    }
  };

  const handleSuccess = () => {
    navigate("/app/dashboard");
  };

  // Auto-advance to success when transaction confirms
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (activeDeposit.isSuccess && step !== "success") {
      setShowConfetti(true);
      handleStepChange("success");
    }
  }, [activeDeposit.isSuccess]);

  // Auto-advance from approval step when allowance is sufficient
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (step === "approval" && !needsApproval && tokenApproval.isSuccess) {
      handleStepChange("referral");
    }
  }, [step, needsApproval, tokenApproval.isSuccess]);

  const steps = ["plan", "details", "referral", "review"] as const;
  const stepLabels = {
    plan: "Choose Plan",
    details: "Enter Details",
    referral: "Referral (Optional)",
    review: "Review & Confirm",
  };

  // Adjust step index for approval step
  const getStepIndex = () => {
    if (step === "success") return -1;
    if (step === "approval") return steps.indexOf("details");
    return steps.indexOf(step as typeof steps[number]);
  };

  const stepIndex = getStepIndex();

  // Format balance for display
  const formatBalance = (balance: bigint | undefined, decimals: number = 18): string => {
    if (!balance) return "0";
    return parseFloat(formatUnits(balance, decimals)).toFixed(4);
  };

  const availableBalance =
    depositData.asset === "BNB"
      ? formatBalance(bnbBalance?.value)
      : formatBalance(usdtBalance?.value, 6);

  // Redirect to connect wallet if not connected
  if (!isConnected) {
    return (
      <div className="w-full bg-background min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
          <p className="text-muted-foreground mb-8">
            Please connect your wallet to start depositing
          </p>
          <Button onClick={() => navigate("/app/dashboard")} size="lg">
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-background min-h-screen">
      {showConfetti && <Confetti />}

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-12"
        >
          <h1 className="text-4xl font-bold mb-2">Start Earning</h1>
          <p className="text-muted-foreground">
            Complete these steps to deposit and start earning fixed returns
          </p>
        </motion.div>

        {/* Progress Indicator */}
        {step !== "success" && step !== "approval" && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mb-12"
          >
            <div className="flex items-center justify-between mb-8">
              {steps.map((s, idx) => (
                <div key={s} className="flex items-center flex-1">
                  <motion.button
                    onClick={() => idx < stepIndex && handleStepChange(s)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                      idx < stepIndex
                        ? "bg-primary text-primary-foreground cursor-pointer"
                        : idx === stepIndex
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {idx < stepIndex ? <Check className="w-5 h-5" /> : idx + 1}
                  </motion.button>
                  {idx < steps.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-2 rounded-full transition-colors ${
                        idx < stepIndex ? "bg-primary" : "bg-muted"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Step Labels */}
            <div className="flex justify-between text-xs">
              {steps.map((s) => (
                <span
                  key={s}
                  className={`font-semibold transition-colors ${
                    step === s ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {stepLabels[s]}
                </span>
              ))}
            </div>
          </motion.div>
        )}

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {/* PLAN SELECTION */}
          {step === "plan" && (
            <motion.div
              key="plan"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="mb-12"
            >
              <h2 className="text-2xl font-bold mb-6">Choose Your Plan</h2>

              {isLoadingPlans ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="grid gap-4">
                  {plans.map((plan) => (
                    <motion.button
                      key={plan.id}
                      variants={itemVariants}
                      onClick={() =>
                        setDepositData({ ...depositData, plan: plan.id })
                      }
                      className={`relative p-6 rounded-2xl border-2 transition-all text-left overflow-hidden group ${
                        depositData.plan === plan.id
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card hover:border-primary/50"
                      }`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity" />

                      <div className="relative z-10 flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-bold">{plan.name}</h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            {plan.description}
                          </p>
                        </div>
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                            depositData.plan === plan.id
                              ? "border-primary bg-primary"
                              : "border-border"
                          }`}
                        >
                          {depositData.plan === plan.id && (
                            <Check className="w-4 h-4 text-primary-foreground" />
                          )}
                        </div>
                      </div>

                      <div className="relative z-10 grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Return</p>
                          <p className="text-xl font-bold text-primary">
                            {plan.returnRate.toFixed(1)}%
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">
                            Duration
                          </p>
                          <p className="text-lg font-bold">
                            {Math.round(plan.duration / 86400)}d
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Min</p>
                          <p className="text-lg font-bold">${plan.minDeposit}</p>
                        </div>
                      </div>

                      {plan.badge && (
                        <Badge className="mt-4 bg-primary text-primary-foreground">
                          {plan.badge}
                        </Badge>
                      )}
                    </motion.button>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* DETAILS STEP */}
          {step === "details" && selectedPlan && (
            <motion.div
              key="details"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="mb-12"
            >
              <h2 className="text-2xl font-bold mb-6">Enter Details</h2>
              <div className="space-y-6 bg-card border border-border rounded-2xl p-8">
                {/* Plan Summary */}
                <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 mb-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        Selected Plan
                      </p>
                      <p className="text-lg font-bold">{selectedPlan.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground mb-1">Fixed Return</p>
                      <p className="text-2xl font-bold text-primary">
                        {selectedPlan.returnRate.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* Amount Input */}
                <div>
                  <Label htmlFor="amount" className="mb-2 block text-sm font-semibold">
                    Deposit Amount (USD)
                  </Label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      placeholder={`Min $${selectedPlan.minDeposit}`}
                      value={depositData.amount}
                      onChange={(e) =>
                        setDepositData({ ...depositData, amount: e.target.value })
                      }
                      className="pl-10 rounded-xl text-lg"
                    />
                  </div>
                  {depositData.amount && parseFloat(depositData.amount) > 0 && (
                    <>
                      {parseFloat(depositData.amount) < selectedPlan.minDeposit ? (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-sm text-destructive mt-2 flex items-center gap-1"
                        >
                          <AlertCircle className="w-3 h-3" />
                          Minimum deposit is ${selectedPlan.minDeposit}
                        </motion.p>
                      ) : (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-sm text-primary mt-2 font-semibold"
                        >
                          Est. Return at Maturity:{" "}
                          {formatUSDCAmount(
                            (parseFloat(depositData.amount) * selectedPlan.returnRate) /
                            100
                          )}{" "}
                          USDC
                        </motion.p>
                      )}
                    </>
                  )}
                </div>

                {/* Asset Selector */}
                <div>
                  <Label htmlFor="asset" className="mb-2 block text-sm font-semibold">
                    Payment Asset
                  </Label>
                  <Select
                    value={depositData.asset}
                    onValueChange={(value) =>
                      setDepositData({
                        ...depositData,
                        asset: value as "BNB" | "USDC",
                      })
                    }
                  >
                    <SelectTrigger className="rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BNB">
                        <span className="flex items-center gap-2">
                          BNB - Binance Coin
                        </span>
                      </SelectItem>
                      <SelectItem value="USDC">
                        <span className="flex items-center gap-2">
                          USDC - USD Coin
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-2">
                    {depositData.asset === "BNB"
                      ? "BNB will be automatically converted to USDC"
                      : "USDC requires approval before deposit"}
                  </p>
                </div>

                {/* Available Balance */}
                <div className="bg-muted rounded-xl p-4">
                  <p className="text-xs text-muted-foreground mb-1">Available Balance</p>
                  <p className="text-lg font-bold">
                    {availableBalance} {depositData.asset}
                  </p>
                  {depositData.amount && parseFloat(depositData.amount) > parseFloat(availableBalance) && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-xs text-destructive mt-2 flex items-center gap-1"
                    >
                      <AlertCircle className="w-3 h-3" />
                      Insufficient balance
                    </motion.p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* APPROVAL STEP (USDC only) */}
          {step === "approval" && (
            <motion.div
              key="approval"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="mb-12"
            >
              <h2 className="text-2xl font-bold mb-6">Approve USDC</h2>
              <div className="space-y-6 bg-card border border-border rounded-2xl p-8">
                <p className="text-muted-foreground">
                  You need to approve the BitFlux Vault contract to spend your USDC.
                  This is a one-time approval for your deposit amount.
                </p>

                <div className="bg-primary/10 border border-primary/20 rounded-xl p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-semibold">Amount to Approve:</span>
                    <span className="text-lg font-bold">
                      {depositData.amount} USDC
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Current allowance: {formatUnits(tokenApproval.allowance, 6)} USDC
                  </p>
                </div>

                {/* Error state for approval */}
                {tokenApproval.error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-destructive/10 border border-destructive/30 rounded-xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-destructive mb-1">
                          Approval Failed
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {tokenApproval.error.message || "Please try approving again"}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                <Button
                  onClick={handleApprove}
                  disabled={tokenApproval.isApproving || !needsApproval}
                  className="w-full rounded-xl"
                  size="lg"
                >
                  {tokenApproval.isApproving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Approving...
                    </>
                  ) : !needsApproval ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Approved
                    </>
                  ) : (
                    "Approve USDC"
                  )}
                </Button>

                {tokenApproval.hash && (
                  <a
                    href={getTxExplorerUrl(tokenApproval.hash, getCurrentNetwork())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 text-sm text-primary hover:underline"
                  >
                    View transaction
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </motion.div>
          )}

          {/* REFERRAL STEP */}
          {step === "referral" && (
            <motion.div
              key="referral"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="mb-12"
            >
              <h2 className="text-2xl font-bold mb-6">Referral Address (Optional)</h2>
              <div className="space-y-6 bg-card border border-border rounded-2xl p-8">
                <p className="text-muted-foreground">
                  Did someone refer you? Enter their wallet address to give them credit
                  and earn rewards together.
                </p>

                <div>
                  <Label htmlFor="referral" className="mb-2 block text-sm font-semibold">
                    Referrer Wallet Address
                  </Label>
                  <Input
                    id="referral"
                    placeholder="0x..."
                    value={depositData.referralAddress}
                    onChange={(e) =>
                      setDepositData({
                        ...depositData,
                        referralAddress: e.target.value,
                      })
                    }
                    className="rounded-xl font-mono text-sm"
                  />
                  {depositData.referralAddress && !isAddress(depositData.referralAddress) && (
                    <p className="text-xs text-destructive mt-2">
                      Invalid wallet address
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    Leave blank if you don't have a referrer
                  </p>
                </div>

                <div className="bg-accent/10 border border-accent/20 rounded-xl p-4">
                  <p className="text-sm font-semibold mb-2">Referral Benefits</p>
                  <p className="text-sm text-muted-foreground">
                    Your referrer will earn commissions from your deposits across 6 levels
                    of the referral network.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* REVIEW STEP */}
          {step === "review" && selectedPlan && (
            <motion.div
              key="review"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="mb-12"
            >
              <h2 className="text-2xl font-bold mb-6">Review & Confirm</h2>
              <div className="space-y-4 bg-card border border-border rounded-2xl p-8">
                {/* Deposit Summary */}
                <div className="space-y-4 pb-6 border-b border-border">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Plan</span>
                    <span className="font-bold">{selectedPlan.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Deposit Amount (USD)</span>
                    <span className="font-bold">
                      ${depositData.amount}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Asset</span>
                    <span className="font-bold">
                      {depositData.asset}
                      {depositData.asset === "BNB" && (
                        <span className="text-xs text-muted-foreground ml-1">
                          (→ USDC)
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration</span>
                    <span className="font-bold">
                      {Math.round(selectedPlan.duration / 86400)} Days
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fixed Return Rate</span>
                    <span className="font-bold text-primary">
                      {selectedPlan.returnRate.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Estimated Returns */}
                <div className="space-y-4 pb-6 border-b border-border">
                  <h3 className="font-bold text-lg">Estimated Returns</h3>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Return at Maturity ({Math.round(selectedPlan.duration / 86400)} days)
                    </span>
                    <span className="font-bold text-success">
                      +
                      {formatUSDCAmount(
                        parseFloat(depositData.amount) *
                        (selectedPlan.returnRate / 100)
                      )}{" "}
                      USDC
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Amount</span>
                    <span className="font-bold text-success">
                      {formatUSDCAmount(
                        parseFloat(depositData.amount) * (1 + selectedPlan.returnRate / 100)
                      )}{" "}
                      USDC
                    </span>
                  </div>
                </div>

                {/* Referral */}
                {depositData.referralAddress && isAddress(depositData.referralAddress) && (
                  <div className="bg-accent/10 border border-accent/20 rounded-xl p-4">
                    <p className="text-sm font-semibold">Referrer</p>
                    <p className="text-xs text-muted-foreground mt-1 font-mono">
                      {depositData.referralAddress}
                    </p>
                  </div>
                )}

                {/* Risk Acknowledgment */}
                <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground mb-2">Risk Acknowledgment Required</p>
                      <p className="text-xs text-muted-foreground mb-3">
                        DeFi protocols carry risks including smart contract failures, market volatility,
                        and potential loss of funds. Fixed-rate returns are targets subject to platform performance.
                      </p>
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={depositData.riskAcknowledged}
                          onChange={(e) =>
                            setDepositData({
                              ...depositData,
                              riskAcknowledged: e.target.checked,
                            })
                          }
                          className="mt-0.5 w-4 h-4 rounded border-border"
                        />
                        <span className="text-xs text-foreground">
                          I understand the risks and confirm I can afford to lose this deposit entirely.
                          This is not a bank and deposits are not insured.
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Terms */}
                <div className="bg-muted/30 rounded-xl p-4">
                  <p className="text-xs text-muted-foreground">
                    By clicking "Confirm Deposit", you agree to lock your funds for
                    the selected duration and accept the terms of service.
                    {depositData.asset === "BNB" &&
                      " Your BNB will be automatically converted to USDC."}
                  </p>
                </div>

                {/* Error state */}
                {activeDeposit.txState.status === "error" && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-destructive/10 border border-destructive/30 rounded-xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <XCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-destructive mb-1">
                          Transaction Failed
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {activeDeposit.txState.error || "An unexpected error occurred"}
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={handleRetry}
                      variant="outline"
                      size="sm"
                      className="mt-3 w-full border-destructive text-destructive hover:bg-destructive/10"
                    >
                      <RefreshCcw className="w-3 h-3 mr-2" />
                      Try Again
                    </Button>
                  </motion.div>
                )}

                {/* Transaction status */}
                {activeDeposit.txState.status !== "idle" && activeDeposit.txState.status !== "error" && (
                  <div className="bg-primary/10 border border-primary/20 rounded-xl p-4">
                    <div className="flex items-center gap-2">
                      {activeDeposit.isLoading && (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm font-semibold">
                            {activeDeposit.txState.status === "preparing"
                              ? "Preparing transaction..."
                              : activeDeposit.txState.status === "pending"
                              ? "Waiting for confirmation..."
                              : "Confirming transaction..."}
                          </span>
                        </>
                      )}
                      {activeDeposit.txState.hash && (
                        <a
                          href={getTxExplorerUrl(activeDeposit.txState.hash, getCurrentNetwork())}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-sm text-primary hover:underline ml-auto"
                        >
                          View transaction
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* SUCCESS STEP */}
          {step === "success" && selectedPlan && (
            <motion.div
              key="success"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="text-center py-12"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.3 }}
                className="w-20 h-20 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <Check className="w-10 h-10 text-success" />
              </motion.div>

              <h2 className="text-3xl font-bold mb-3">Deposit Successful!</h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                Your ${depositData.amount} deposit using {depositData.asset} has been deposited into
                the {selectedPlan.name} plan. Your earnings will be calculated
                automatically.
              </p>

              {activeDeposit.hash && (
                <a
                  href={getTxExplorerUrl(activeDeposit.hash, getCurrentNetwork())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary hover:underline mb-8"
                >
                  View transaction on BSCScan
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}

              <div className="bg-card border border-border rounded-2xl p-8 mb-8 max-w-md mx-auto text-left">
                <h3 className="font-bold mb-4">Your Deposit Details</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount Deposited (USD)</span>
                    <span className="font-bold">
                      ${depositData.amount}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Method</span>
                    <span className="font-bold">
                      {depositData.asset}{depositData.asset === "BNB" ? " → USDC" : ""}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Plan</span>
                    <span className="font-bold">{selectedPlan.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fixed Return Rate</span>
                    <span className="font-bold text-primary">
                      {selectedPlan.returnRate.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Estimated Earnings</span>
                    <span className="font-bold text-success">
                      +
                      {formatUSDCAmount(
                        parseFloat(depositData.amount) *
                        (selectedPlan.returnRate / 100)
                      )}{" "}
                      USDC
                    </span>
                  </div>
                </div>
              </div>

              <Button size="lg" onClick={handleSuccess} className="rounded-xl">
                Go to Dashboard
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Buttons */}
        {step !== "success" && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex gap-4 justify-between mt-12"
          >
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                if (step === "approval") {
                  handleStepChange("details");
                } else if (stepIndex > 0) {
                  handleStepChange(steps[stepIndex - 1]);
                } else {
                  navigate("/app/dashboard");
                }
              }}
              className="rounded-xl border-primary text-primary"
              disabled={activeDeposit.isLoading}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>

            <Button
              size="lg"
              onClick={handleNext}
              disabled={
                activeDeposit.isLoading ||
                (step === "plan" && depositData.plan < 0) ||
                (step === "details" && (
                  !depositData.amount ||
                  parseFloat(depositData.amount) <= 0 ||
                  parseFloat(depositData.amount) > parseFloat(availableBalance) ||
                  (selectedPlan && parseFloat(depositData.amount) < selectedPlan.minDeposit)
                )) ||
                (step === "approval" && needsApproval) ||
                (step === "referral" && depositData.referralAddress && !isAddress(depositData.referralAddress)) ||
                (step === "review" && !depositData.riskAcknowledged)
              }
              className="rounded-xl"
            >
              {activeDeposit.isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : step === "review" ? (
                <>
                  Confirm Deposit
                  <Check className="w-4 h-4 ml-2" />
                </>
              ) : step === "approval" ? (
                needsApproval ? (
                  "Waiting for Approval..."
                ) : (
                  <>
                    Continue
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </>
                )
              ) : (
                <>
                  Next
                  <ChevronRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

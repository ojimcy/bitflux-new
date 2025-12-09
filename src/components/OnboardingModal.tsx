import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  ArrowLeft,
  DollarSign,
  TrendingUp,
  Users,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

interface OnboardingModalProps {
  open?: boolean;
  onClose?: () => void;
}

const steps = [
  {
    id: 1,
    title: "Welcome to BitFlux! 👋",
    description: "Let's take a quick 2-minute tour to help you get started",
    icon: Sparkles,
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground">
          BitFlux is a DeFi yield platform where you can earn fixed-rate returns on your crypto deposits.
        </p>
        <div className="grid grid-cols-3 gap-4 bg-primary/10 rounded-xl p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">0.4%</p>
            <p className="text-xs text-muted-foreground">1 Day</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">4%</p>
            <p className="text-xs text-muted-foreground">8 Days</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">24%</p>
            <p className="text-xs text-muted-foreground">28 Days</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Choose your lock period and start earning!
        </p>
      </div>
    ),
  },
  {
    id: 2,
    title: "Deposit & Earn",
    description: "Three simple steps to start earning",
    icon: DollarSign,
    content: (
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold">
            1
          </div>
          <div>
            <p className="font-semibold mb-1">Choose Your Plan</p>
            <p className="text-sm text-muted-foreground">
              Select from 1, 8, or 28-day lock periods
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold">
            2
          </div>
          <div>
            <p className="font-semibold mb-1">Deposit BNB or USDT</p>
            <p className="text-sm text-muted-foreground">
              Minimum just $1 - Start with any amount
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold">
            3
          </div>
          <div>
            <p className="font-semibold mb-1">Earn Fixed Returns</p>
            <p className="text-sm text-muted-foreground">
              Watch your balance grow, withdraw at maturity
            </p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 3,
    title: "Track Your Earnings",
    description: "Monitor everything in real-time",
    icon: TrendingUp,
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground">
          Your dashboard shows all your important metrics:
        </p>
        <div className="space-y-3">
          <div className="bg-card border border-border rounded-lg p-3">
            <p className="text-sm font-semibold">Active Deposits</p>
            <p className="text-xs text-muted-foreground">See all your active positions</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-3">
            <p className="text-sm font-semibold">Countdown Timers</p>
            <p className="text-xs text-muted-foreground">Track time until maturity</p>
          </div>
          <div className="bg-card border border-border rounded-lg p-3">
            <p className="text-sm font-semibold">Total Earnings</p>
            <p className="text-xs text-muted-foreground">See your cumulative returns</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 4,
    title: "Earn More with Referrals",
    description: "Share and earn passive income",
    icon: Users,
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground">
          Boost your earnings by inviting friends:
        </p>
        <div className="bg-primary/10 border border-primary/30 rounded-xl p-4">
          <p className="font-semibold mb-3">Multi-Level Commissions</p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex justify-between">
              <span>Level 1:</span>
              <span className="font-bold text-primary">10%</span>
            </div>
            <div className="flex justify-between">
              <span>Level 2:</span>
              <span className="font-bold text-primary">5%</span>
            </div>
            <div className="flex justify-between">
              <span>Level 3:</span>
              <span className="font-bold text-primary">4%</span>
            </div>
            <div className="flex justify-between">
              <span>Level 4-6:</span>
              <span className="font-bold text-primary">3-1%</span>
            </div>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Share your unique referral link from the Referrals page
        </p>
      </div>
    ),
  },
];

export function OnboardingModal({ open: controlledOpen, onClose }: OnboardingModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [internalOpen, setInternalOpen] = useState(false);

  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;

  useEffect(() => {
    // Check if user has seen onboarding
    const hasSeenOnboarding = localStorage.getItem("bitflux-onboarding-completed");
    if (!hasSeenOnboarding && controlledOpen === undefined) {
      // Show onboarding after a short delay
      const timer = setTimeout(() => {
        setInternalOpen(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [controlledOpen]);

  const handleClose = () => {
    localStorage.setItem("bitflux-onboarding-completed", "true");
    if (onClose) {
      onClose();
    } else {
      setInternalOpen(false);
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleClose();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    handleClose();
  };

  const currentStepData = steps[currentStep];
  const Icon = currentStepData.icon;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon className="w-6 h-6 text-primary" />
            {currentStepData.title}
          </DialogTitle>
          <DialogDescription>{currentStepData.description}</DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="py-6"
          >
            {currentStepData.content}
          </motion.div>
        </AnimatePresence>

        {/* Progress Indicator */}
        <div className="flex gap-2 justify-center my-4">
          {steps.map((step, idx) => (
            <div
              key={step.id}
              className={`h-2 rounded-full transition-all ${
                idx === currentStep
                  ? "w-8 bg-primary"
                  : idx < currentStep
                    ? "w-2 bg-primary/50"
                    : "w-2 bg-muted"
              }`}
            />
          ))}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center gap-3">
          <div className="flex gap-2">
            {currentStep > 0 && (
              <Button
                variant="outline"
                onClick={handlePrevious}
                className="rounded-xl"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant="ghost"
              onClick={handleSkip}
              className="rounded-xl"
            >
              Skip Tour
            </Button>
            <Button
              onClick={handleNext}
              className="rounded-xl"
            >
              {currentStep === steps.length - 1 ? (
                <>
                  Get Started
                  <CheckCircle2 className="w-4 h-4 ml-2" />
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Helper Text */}
        <p className="text-center text-xs text-muted-foreground mt-2">
          Step {currentStep + 1} of {steps.length}
        </p>
      </DialogContent>
    </Dialog>
  );
}

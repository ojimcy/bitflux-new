import { useState } from "react";
import { motion } from "framer-motion";
import { Calculator } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DEPOSIT_PLANS } from "@/utils/mockData";

export function ReturnsCalculator() {
  const [amount, setAmount] = useState("");
  const [planId, setPlanId] = useState("premium");

  const selectedPlan = DEPOSIT_PLANS.find((p) => p.id === planId);
  const calculatedReturn = amount && selectedPlan
    ? (parseFloat(amount) * selectedPlan.returnRate) / 100
    : 0;
  const totalReturn = amount ? parseFloat(amount) + calculatedReturn : 0;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          size="lg"
          variant="outline"
          className="rounded-xl border-primary text-primary hover:bg-primary/10"
        >
          <Calculator className="w-4 h-4 mr-2" />
          Calculate Returns
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Returns Calculator</DialogTitle>
          <DialogDescription>
            See how much you can earn with BitFlux
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Amount Input */}
          <div>
            <Label htmlFor="calc-amount">Deposit Amount (USD)</Label>
            <Input
              id="calc-amount"
              type="number"
              placeholder="1000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-2"
            />
          </div>

          {/* Plan Selection */}
          <div>
            <Label htmlFor="calc-plan">Choose Plan</Label>
            <Select value={planId} onValueChange={setPlanId}>
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DEPOSIT_PLANS.map((plan) => (
                  <SelectItem key={plan.id} value={plan.id}>
                    {plan.name} - {plan.returnRate}% ({plan.duration} days)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Results */}
          {amount && parseFloat(amount) > 0 && selectedPlan && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-primary/10 border border-primary/30 rounded-xl p-6 space-y-3"
            >
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Your Deposit</span>
                <span className="text-lg font-bold">${parseFloat(amount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Lock Period</span>
                <span className="text-lg font-bold">{selectedPlan.duration} days</span>
              </div>
              <div className="border-t border-primary/20 pt-3 flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Returns at Maturity</span>
                <span className="text-lg font-bold text-success">
                  +${calculatedReturn.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold">Total Amount</span>
                <span className="text-2xl font-bold text-primary">
                  ${totalReturn.toFixed(2)}
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

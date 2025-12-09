import { useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  DollarSign,
  PieChart as PieChartIcon,
  BarChart3,
  Calculator,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  mockDepositHistory,
  mockReturnsHistory,
  mockDepositStatus,
  DEPOSIT_PLANS,
} from "@/utils/mockData";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};
function StatCard({
  icon: Icon,
  label,
  value,
  change,
}: {
  icon: any;
  label: string;
  value: string | number;
  change?: string;
}) {
  return (
    <motion.div variants={itemVariants}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{label}</CardTitle>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value}</div>
          {change && (
            <p className="text-xs text-muted-foreground mt-1">{change}</p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function ROICalculator() {
  const [amount, setAmount] = useState("1000");
  const [plan, setPlan] = useState("standard");

  const selectedPlan = DEPOSIT_PLANS.find((p) => p.id === plan);
  const principal = parseFloat(amount) || 0;
  const totalReturn = selectedPlan
    ? principal * (selectedPlan.returnRate / 100)
    : 0;
  const dailyReturn = selectedPlan && selectedPlan.duration > 0
    ? totalReturn / selectedPlan.duration
    : 0;
  const totalAtMaturity = principal + totalReturn;

  return (
    <motion.div variants={itemVariants}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            ROI Calculator
          </CardTitle>
          <CardDescription>
            Calculate your potential returns based on deposit amount and plan
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="calc-amount">Deposit Amount (USDC)</Label>
              <Input
                id="calc-amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1000"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="calc-plan">Select Plan</Label>
              <Select value={plan} onValueChange={setPlan}>
                <SelectTrigger id="calc-plan">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DEPOSIT_PLANS.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} - {p.returnRate}% ({p.duration} days)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Lock Period</span>
              <span className="text-lg font-bold">
                {selectedPlan?.duration} days
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Daily Return</span>
              <span className="text-lg font-bold text-success">
                +${dailyReturn.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                Total Return at Maturity
              </span>
              <span className="text-2xl font-bold text-primary">
                +${totalReturn.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t">
              <span className="text-sm font-semibold">Total Amount</span>
              <span className="text-2xl font-bold">
                ${totalAtMaturity.toFixed(2)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Analytics() {
  const [timeframe, setTimeframe] = useState("30d");

  const totalDeposits = mockDepositHistory[mockDepositHistory.length - 1].cumulative;
  const totalReturns = mockReturnsHistory[mockReturnsHistory.length - 1].cumulative;
  const roi = ((totalReturns / totalDeposits) * 100).toFixed(2);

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
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold mb-2">Portfolio Analytics</h1>
                <p className="text-muted-foreground">
                  Track your investment performance and returns over time
                </p>
              </div>
              <Select value={timeframe} onValueChange={setTimeframe}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                  <SelectItem value="90d">Last 90 Days</SelectItem>
                  <SelectItem value="1y">Last Year</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </motion.div>
        </motion.div>

        {/* Stats Overview */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12"
        >
          <StatCard
            icon={DollarSign}
            label="Total Deposited"
            value={`$${totalDeposits.toLocaleString()}`}
            change="+8% from last month"
          />
          <StatCard
            icon={TrendingUp}
            label="Total Returns"
            value={`$${totalReturns.toLocaleString()}`}
            change="+12% from last month"
          />
          <StatCard
            icon={BarChart3}
            label="Average ROI"
            value={`${roi}%`}
            change="Across all deposits"
          />
          <StatCard
            icon={PieChartIcon}
            label="Active Deposits"
            value={mockDepositStatus.find((s) => s.name === "Active")?.value || 0}
            change={`$${mockDepositStatus.find((s) => s.name === "Active")?.amount.toLocaleString()} locked`}
          />
        </motion.div>

        {/* ROI Calculator */}
        <ROICalculator />
      </div>
    </div>
  );
}

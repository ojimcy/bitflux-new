import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { TrendingUp, Lock, DollarSign, Users, Loader2 } from "lucide-react";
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
import { useUserStats } from "@/hooks/useUserStats";
import { useUserDeposits } from "@/hooks/useUserDeposits";
import { useReferrals } from "@/hooks/useReferrals";
import { formatUSDC } from "@/lib/constants";
import { OnboardingModal } from "@/components/OnboardingModal";
import { QuickDepositCard } from "@/components/QuickDepositCard";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
} as const;

function CountdownTimer({ maturityDate }: { maturityDate: Date }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const diff = maturityDate.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft("Matured");
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);

      setTimeLeft(`${days}d ${hours}h ${minutes}m`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000);

    return () => clearInterval(interval);
  }, [maturityDate]);

  return <span className="font-mono text-sm">{timeLeft}</span>;
}

function StatCard({
  icon: Icon,
  label,
  value,
  trend,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  trend?: string;
}) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-card border border-border rounded-2xl p-6 hover:shadow-lg transition-shadow"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center text-primary">
          {Icon}
        </div>
        {trend && (
          <div className="text-xs font-semibold text-success flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            {trend}
          </div>
        )}
      </div>
      <p className="text-sm text-muted-foreground mb-2">{label}</p>
      <p className="text-3xl font-bold text-foreground">{value}</p>
    </motion.div>
  );
}

export default function Dashboard() {
  const { formatted: stats, isLoading: isLoadingStats } = useUserStats();
  const { activeDeposits, isLoading: isLoadingDeposits } = useUserDeposits();
  const { totalReferrals } = useReferrals();

  // Show loading state while data is being fetched
  const isLoading = isLoadingStats || isLoadingDeposits;

  return (
    <div className="w-full bg-background min-h-screen">
      <OnboardingModal />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-8"
        >
          <motion.div variants={itemVariants}>
            <h1 className="text-4xl md:text-5xl font-bold mb-2">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back! Here's your portfolio overview.
            </p>
          </motion.div>
        </motion.div>

        {/* Quick Deposit Card */}
        <div className="mb-12">
          <QuickDepositCard />
        </div>

        {/* Stats Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
        >
          <StatCard
            icon={<DollarSign className="w-5 h-5" />}
            label="Total Invested"
            value={isLoading ? "-" : `$${stats.totalInvested}`}
          />
          <StatCard
            icon={<Lock className="w-5 h-5" />}
            label="Active Deposits"
            value={isLoading ? "-" : stats.activeDeposits}
          />
          <StatCard
            icon={<TrendingUp className="w-5 h-5" />}
            label="Matured"
            value={isLoading ? "-" : stats.maturedDeposits}
          />
          <StatCard
            icon={<Users className="w-5 h-5" />}
            label="Referral Earnings"
            value={isLoading ? "-" : `$${stats.referralEarnings}`}
            trend={totalReferrals > 0 ? `${totalReferrals} referrals` : undefined}
          />
        </motion.div>

        {/* Active Deposits Section */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="bg-card border border-border rounded-2xl p-6 shadow-lg"
        >
          <h2 className="text-2xl font-bold mb-6">Active Deposits</h2>

          {isLoading ? (
            <div className="text-center py-12">
              <Loader2 className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
              <p className="text-muted-foreground">Loading deposits...</p>
            </div>
          ) : activeDeposits.length === 0 ? (
            <div className="text-center py-12">
              <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground mb-4">No active deposits yet</p>
              <Button
                className="rounded-xl"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                Start Your First Deposit
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="rounded-tl-lg">Plan</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Returns</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>Maturity Date</TableHead>
                    <TableHead>Time Left</TableHead>
                    <TableHead className="rounded-tr-lg">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeDeposits.map((deposit, idx) => {
                    const startDate = new Date(deposit.created_at);
                    const maturityDate = new Date(deposit.matures_at);
                    const returns = deposit.maturity_amount - deposit.amount;
                    const planName = deposit.plan_days === 3 ? "Flexible" : deposit.plan_days === 8 ? "Standard" : "Premium";

                    return (
                      <motion.tr
                        key={deposit.order_id.toString()}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="border-border hover:bg-primary/5 transition-colors"
                      >
                        <TableCell className="font-semibold">{planName}</TableCell>
                        <TableCell className="font-semibold">
                          ${deposit.amount.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-success font-semibold">
                          +${returns.toFixed(2)} ({deposit.return_percentage.toFixed(1)}%)
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {startDate.toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {maturityDate.toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <CountdownTimer maturityDate={maturityDate} />
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-warning text-warning-foreground rounded-lg">
                            Active
                          </Badge>
                        </TableCell>
                      </motion.tr>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </motion.div>

        {/* Info Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-2 gap-6 mt-12"
        >
          <motion.div
            variants={itemVariants}
            className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-8"
          >
            <h3 className="text-lg font-bold mb-3">Earn More with Referrals</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Invite friends and earn 5% on Level 1, decreasing commissions for deeper
              levels. No limit to how much you can earn!
            </p>
            <Link to="/app/referrals">
              <Button variant="outline" className="rounded-xl w-full border-primary text-primary">
                View Referral Dashboard
              </Button>
            </Link>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="bg-gradient-to-br from-accent/10 to-primary/10 border border-accent/20 rounded-2xl p-8"
          >
            <h3 className="text-lg font-bold mb-3">Maximize Your Returns</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Premium plans offer 24% fixed return with 28-day lock-up. Consider your
              investment timeline to choose the best plan.
            </p>
            <Button
              variant="outline"
              className="rounded-xl w-full border-primary text-primary"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              Make a Deposit
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

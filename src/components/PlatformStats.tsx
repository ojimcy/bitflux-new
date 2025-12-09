import { motion } from "framer-motion";
import { TrendingUp, DollarSign, Users, Lock } from "lucide-react";
import { useEffect, useState } from "react";

interface StatItem {
  label: string;
  value: string;
  icon: React.ReactNode;
  trend?: string;
  isLoading?: boolean;
}

// TODO: Replace with real contract data
const getMockStats = (): StatItem[] => [
  {
    label: "Total Value Locked",
    value: "$2,340,567",
    icon: <Lock className="w-5 h-5" />,
    trend: "+12.5%",
    isLoading: false,
  },
  {
    label: "Total Returns Paid",
    value: "$456,789",
    icon: <TrendingUp className="w-5 h-5" />,
    trend: "+8.3%",
    isLoading: false,
  },
  {
    label: "Active Deposits",
    value: "1,234",
    icon: <DollarSign className="w-5 h-5" />,
    trend: "+15 today",
    isLoading: false,
  },
  {
    label: "Total Users",
    value: "3,456",
    icon: <Users className="w-5 h-5" />,
    trend: "+23 this week",
    isLoading: false,
  },
];

interface PlatformStatsProps {
  variant?: "hero" | "full";
  className?: string;
}

export function PlatformStats({ variant = "full", className = "" }: PlatformStatsProps) {
  const [stats, setStats] = useState<StatItem[]>(getMockStats());

  useEffect(() => {
    // TODO: Fetch real stats from contract
    // Example:
    // const fetchStats = async () => {
    //   const tvl = await getTotalValueLocked();
    //   const returns = await getTotalReturnsPaid();
    //   const deposits = await getActiveDepositsCount();
    //   const users = await getTotalUsersCount();
    //
    //   setStats([
    //     { label: "Total Value Locked", value: `$${tvl}`, ... },
    //     { label: "Total Returns Paid", value: `$${returns}`, ... },
    //     { label: "Active Deposits", value: deposits, ... },
    //     { label: "Total Users", value: users, ... },
    //   ]);
    // };
    //
    // fetchStats();
    // const interval = setInterval(fetchStats, 60000); // Update every minute
    // return () => clearInterval(interval);
  }, []);

  if (variant === "hero") {
    return (
      <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 ${className}`}>
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-card border border-border rounded-xl p-4 text-center hover:border-primary/50 transition-colors"
          >
            <div className="flex items-center justify-center gap-2 mb-2 text-primary">
              {stat.icon}
            </div>
            <p className="text-2xl font-bold mb-1">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}
    >
      {stats.map((stat, idx) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          className="bg-card border border-border rounded-2xl p-6 hover:shadow-lg transition-all"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center text-primary">
              {stat.icon}
            </div>
            {stat.trend && (
              <div className="text-xs font-semibold text-success flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                {stat.trend}
              </div>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-2">{stat.label}</p>
          {stat.isLoading ? (
            <div className="h-9 bg-muted animate-pulse rounded" />
          ) : (
            <p className="text-3xl font-bold text-foreground">{stat.value}</p>
          )}
        </motion.div>
      ))}
    </motion.div>
  );
}

// Component for displaying a single prominent stat
interface PromStatProps {
  label: string;
  value: string;
  sublabel?: string;
  icon?: React.ReactNode;
}

export function ProminentStat({ label, value, sublabel, icon }: PromStatProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30 rounded-2xl p-8 text-center"
    >
      {icon && (
        <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
          {icon}
        </div>
      )}
      <p className="text-sm text-muted-foreground mb-2">{label}</p>
      <p className="text-5xl font-bold text-primary mb-2">{value}</p>
      {sublabel && <p className="text-sm text-muted-foreground">{sublabel}</p>}
    </motion.div>
  );
}

// Component for live stats ticker
export function LiveStatsTicker() {
  const [currentStat, setCurrentStat] = useState(0);
  const stats = [
    { label: "Last deposit", value: "$1,250", time: "2 min ago" },
    { label: "Last withdrawal", value: "$3,450", time: "5 min ago" },
    { label: "Returns paid today", value: "$12,340", time: "24h" },
    { label: "New users today", value: "23", time: "24h" },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStat((prev) => (prev + 1) % stats.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [stats.length]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-card border border-border rounded-lg px-4 py-3 flex items-center justify-between"
    >
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
        <motion.div
          key={currentStat}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          <p className="text-sm">
            <span className="text-muted-foreground">{stats[currentStat].label}:</span>{" "}
            <span className="font-bold">{stats[currentStat].value}</span>{" "}
            <span className="text-xs text-muted-foreground">({stats[currentStat].time})</span>
          </p>
        </motion.div>
      </div>
      <span className="text-xs text-muted-foreground">Live</span>
    </motion.div>
  );
}

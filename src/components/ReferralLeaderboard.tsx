import { motion } from "framer-motion";
import { Trophy, Medal, Award, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

interface ReferralLeaderboardProps {
  userAddress?: string;
  userReferrals?: number;
  userEarnings?: number;
}

export function ReferralLeaderboard({
  userAddress,
  userReferrals,
  userEarnings,
}: ReferralLeaderboardProps) {
  // Fetch leaderboard data
  const { data: leaderboardData, isLoading } = useQuery({
    queryKey: ["referralLeaderboard"],
    queryFn: async () => {
      return await apiClient.getReferralLeaderboard(10);
    },
    refetchInterval: false, // Only fetch on mount
  });

  // Format address for display
  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Find user's rank in leaderboard
  const userRank = userAddress
    ? leaderboardData?.findIndex(
        (entry) => entry.wallet_address.toLowerCase() === userAddress.toLowerCase()
      ) + 1
    : undefined;

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Award className="w-5 h-5 text-orange-600" />;
      default:
        return <span className="text-muted-foreground font-bold">#{rank}</span>;
    }
  };

  const getBadgeColor = (badge?: string) => {
    switch (badge) {
      case "gold":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/30";
      case "silver":
        return "bg-gray-400/10 text-gray-400 border-gray-400/30";
      case "bronze":
        return "bg-orange-600/10 text-orange-600 border-orange-600/30";
      default:
        return "";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-2xl p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold mb-1">Referral Leaderboard</h2>
          <p className="text-sm text-muted-foreground">Top referrers this month</p>
        </div>
        <Trophy className="w-8 h-8 text-primary" />
      </div>

      {/* Leaderboard Table */}
      <div className="space-y-2">
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Loading leaderboard...</div>
        ) : !leaderboardData || leaderboardData.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No leaderboard data available yet
          </div>
        ) : (
          leaderboardData.map((entry, idx) => {
            const rank = idx + 1;
            const badge =
              rank === 1 ? "gold" : rank === 2 ? "silver" : rank === 3 ? "bronze" : undefined;

            return (
              <motion.div
                key={entry.wallet_address}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`flex items-center justify-between p-4 rounded-xl transition-all ${
                  rank <= 3
                    ? "bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/30"
                    : "bg-muted/50 hover:bg-muted"
                }`}
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-10 flex items-center justify-center">
                    {getRankIcon(rank)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold">
                        {formatAddress(entry.wallet_address)}
                      </span>
                      {badge && (
                        <Badge
                          variant="outline"
                          className={`text-xs ${getBadgeColor(badge)}`}
                        >
                          {badge}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {entry.referral_count} referrals
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary">${entry.total_earnings.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">earned</p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* User Position (if provided) */}
      {userAddress && userRank && userRank > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 pt-6 border-t border-border"
        >
          <p className="text-sm font-semibold mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            Your Position
          </p>
          <div className="flex items-center justify-between p-4 rounded-xl bg-primary/10 border border-primary/30">
            <div className="flex items-center gap-4">
              <div className="w-10 flex items-center justify-center">
                {getRankIcon(userRank)}
              </div>
              <div>
                <span className="font-mono text-sm font-semibold">
                  {formatAddress(userAddress)}
                </span>
                <p className="text-xs text-muted-foreground mt-1">
                  {userReferrals || 0} referrals
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-primary">
                ${userEarnings ? userEarnings.toFixed(2) : "0.00"}
              </p>
              <p className="text-xs text-muted-foreground">earned</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Info Banner */}
      <div className="mt-6 p-4 bg-accent/10 rounded-xl border border-accent/30">
        <p className="text-sm text-muted-foreground">
          <strong>Note:</strong> Leaderboard updates monthly. Keep referring to climb the
          ranks and earn more rewards!
        </p>
      </div>
    </motion.div>
  );
}

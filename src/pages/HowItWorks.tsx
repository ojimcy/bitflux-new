import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  TrendingUp,
  Zap,
  DollarSign,
  Shield,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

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
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
} as const;

export default function HowItWorks() {
  return (
    <div className="w-full bg-background min-h-screen">
      {/* Hero Section */}
      <section className="relative py-24 bg-gradient-to-br from-background via-background to-accent/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center mb-16"
          >
            <motion.h1
              variants={itemVariants}
              className="text-5xl md:text-6xl font-bold mb-6"
            >
              How BitFlux Works
            </motion.h1>
            <motion.p
              variants={itemVariants}
              className="text-xl text-muted-foreground max-w-3xl mx-auto"
            >
              Understanding our leveraged DeFi trading vault and how we generate
              fixed-rate returns for depositors
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Overview Section */}
      <section className="py-16 bg-card">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.h2
              variants={itemVariants}
              className="text-3xl font-bold mb-6 text-center"
            >
              The Simple Overview
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-lg text-muted-foreground mb-8 text-center max-w-2xl mx-auto"
            >
              BitFlux is a decentralized margin trading vault on Binance Smart Chain.
              We pool user deposits to execute leveraged trading strategies, then share
              the returns with depositors at fixed rates based on their lock periods.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="grid md:grid-cols-3 gap-6"
            >
              <div className="bg-background border border-border rounded-xl p-6 text-center">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-bold mb-2">You Deposit</h3>
                <p className="text-sm text-muted-foreground">
                  Deposit BNB or USDT into one of our three lock period plans (1, 8, or 28 days)
                </p>
              </div>

              <div className="bg-background border border-border rounded-xl p-6 text-center">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-bold mb-2">We Trade</h3>
                <p className="text-sm text-muted-foreground">
                  We pool funds and execute leveraged trades (up to 4x) on Venus Protocol and PancakeSwap
                </p>
              </div>

              <div className="bg-background border border-border rounded-xl p-6 text-center">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-bold mb-2">You Earn</h3>
                <p className="text-sm text-muted-foreground">
                  Receive fixed-rate returns at maturity (0.4% to 24% depending on lock period)
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Detailed Process */}
      <section className="py-16 bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.h2
              variants={itemVariants}
              className="text-3xl font-bold mb-12 text-center"
            >
              Step-by-Step Process
            </motion.h2>

            <div className="space-y-8">
              {/* Step 1 */}
              <motion.div
                variants={itemVariants}
                className="flex gap-6 items-start"
              >
                <div className="flex-shrink-0 w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-lg">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-3">Choose Your Plan</h3>
                  <p className="text-muted-foreground mb-4">
                    Select from three lock period options based on your investment timeline:
                  </p>
                  <div className="bg-card border border-border rounded-lg p-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Flexible Plan:</span>
                      <span className="text-primary">1 day lock, 0.4% return</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Standard Plan:</span>
                      <span className="text-primary">8 days lock, 4% return</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Premium Plan:</span>
                      <span className="text-primary">28 days lock, 24% return</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Step 2 */}
              <motion.div
                variants={itemVariants}
                className="flex gap-6 items-start"
              >
                <div className="flex-shrink-0 w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-lg">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-3">Make Your Deposit</h3>
                  <p className="text-muted-foreground mb-4">
                    Deposit BNB or USDT through our verified smart contract. Minimum deposit is just $1.
                    BNB deposits are automatically swapped to USDT via PancakeSwap during the deposit transaction.
                  </p>
                  <div className="bg-card border border-border rounded-lg p-4">
                    <p className="text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 inline mr-2 text-primary" />
                      Your funds are locked in the smart contract for the chosen duration
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      <CheckCircle2 className="w-4 h-4 inline mr-2 text-primary" />
                      You can track your deposit status in real-time on the dashboard
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Step 3 */}
              <motion.div
                variants={itemVariants}
                className="flex gap-6 items-start"
              >
                <div className="flex-shrink-0 w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-lg">
                  3
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-3">We Execute Trading Strategies</h3>
                  <p className="text-muted-foreground mb-4">
                    Your deposit joins our pooled vault. We use these funds to execute margin trades
                    on established DeFi protocols:
                  </p>
                  <div className="space-y-3">
                    <div className="bg-card border border-border rounded-lg p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <Shield className="w-5 h-5 text-primary" />
                        <span className="font-semibold">Venus Protocol</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Borrow assets at low interest rates to increase our position size (leverage up to 4x)
                      </p>
                    </div>
                    <div className="bg-card border border-border rounded-lg p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <TrendingUp className="w-5 h-5 text-primary" />
                        <span className="font-semibold">PancakeSwap</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Execute spot trades and provide liquidity to generate trading profits
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Step 4 */}
              <motion.div
                variants={itemVariants}
                className="flex gap-6 items-start"
              >
                <div className="flex-shrink-0 w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-lg">
                  4
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-3">Earn Fixed-Rate Returns</h3>
                  <p className="text-muted-foreground mb-4">
                    At the end of your lock period, your deposit matures and you can withdraw your
                    principal plus your fixed-rate returns.
                  </p>
                  <div className="bg-primary/10 border border-primary/30 rounded-lg p-4">
                    <p className="text-sm font-semibold mb-2">Example:</p>
                    <p className="text-sm text-muted-foreground">
                      Deposit $1,000 in the Premium Plan (28 days) → Withdraw $1,240 at maturity
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Step 5 */}
              <motion.div
                variants={itemVariants}
                className="flex gap-6 items-start"
              >
                <div className="flex-shrink-0 w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-lg">
                  5
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-3">Earn More Through Referrals</h3>
                  <p className="text-muted-foreground mb-4">
                    Share your unique referral link and earn commissions on your referrals' profits across
                    6 levels. This is completely optional but can significantly boost your earnings.
                  </p>
                  <div className="bg-card border border-border rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>Level 1: <span className="text-primary font-bold">10%</span></div>
                      <div>Level 2: <span className="text-primary font-bold">5%</span></div>
                      <div>Level 3: <span className="text-primary font-bold">4%</span></div>
                      <div>Level 4: <span className="text-primary font-bold">3%</span></div>
                      <div>Level 5: <span className="text-primary font-bold">2%</span></div>
                      <div>Level 6: <span className="text-primary font-bold">1%</span></div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.h2 variants={itemVariants} className="text-4xl font-bold mb-6">
              Ready to Start Earning?
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto"
            >
              Now that you understand how BitFlux works, start depositing and earning fixed-rate returns
            </motion.p>
            <motion.div variants={itemVariants} className="flex gap-4 justify-center">
              <Link to="/app/dashboard">
                <Button size="lg" className="rounded-xl">
                  Start Earning
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/">
                <Button size="lg" variant="outline" className="rounded-xl border-primary">
                  Back to Home
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

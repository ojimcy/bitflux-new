import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Zap,
  Lock,
  TrendingUp,
  Shield,
  Users,
  DollarSign,
  CheckCircle2,
  Star,
  Clock,
  Sparkles,
  BadgeCheck,
  Globe,
  Activity,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { DEPOSIT_PLANS } from "@/utils/mockData";
import { useState, useEffect } from "react";
import { ReturnsCalculator } from "@/components/ReturnsCalculator";
import { PlatformStats } from "@/components/PlatformStats";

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

export default function Landing() {
  const [_expandedFaqItem, _setExpandedFaqItem] = useState<string | null>(null);
  const [showStickyCTA, setShowStickyCTA] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show sticky CTA after scrolling 800px
      setShowStickyCTA(window.scrollY > 800);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const faqItems = [
    {
      id: "q1",
      question: "How does BitFlux generate returns?",
      answer:
        "BitFlux pools user deposits to execute leveraged margin trades (up to 4x) on Venus Protocol and PancakeSwap. Trading profits are used to pay fixed-rate returns to depositors based on their chosen lock period. Returns are subject to smart contract execution.",
    },
    {
      id: "q2",
      question: "Can I withdraw my funds before maturity?",
      answer:
        "No, all deposit plans have lock periods (1 day, 8 days, or 28 days). You can only withdraw after your deposit matures. This ensures we can execute trading strategies and provide fixed-rate returns.",
    },
    {
      id: "q3",
      question: "What are the fixed returns?",
      answer:
        "1-day plan: 0.4% | 8-day plan: 4% | 28-day plan: 24%. These are target fixed-rate returns paid at maturity. All returns are subject to smart contract execution and platform performance.",
    },
    {
      id: "q4",
      question: "How does the referral program work?",
      answer:
        "Earn up to 24% of your referred users' profits across 6 levels. Level 1 (direct referrals) earn 10%, Level 2 earns 5%, Level 3 earns 4%, Level 4 earns 3%, and Levels 5-6 earn 1% each.",
    },
    {
      id: "q5",
      question: "What is Public TP/SL execution?",
      answer:
        "Anyone can execute Take Profit or Stop Loss orders on our trading positions when price targets are hit. Executors earn gas rewards (0.01-0.05 BNB) for helping manage positions, ensuring positions close even if our team is unavailable.",
    },
    {
      id: "q6",
      question: "What's the minimum deposit?",
      answer:
        "Just $1 equivalent in either BNB or USDT for all plans. BNB deposits are automatically converted to USDT on PancakeSwap during the deposit process.",
    },
  ];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-accent/5 overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ duration: 1 }}
            className="absolute top-20 right-20 w-72 h-72 bg-primary rounded-full blur-3xl"
          />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="absolute bottom-32 left-20 w-96 h-96 bg-accent rounded-full blur-3xl"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid md:grid-cols-2 gap-12 items-center"
          >
            {/* Left Content */}
            <div className="flex flex-col justify-center">
              <motion.div
                variants={itemVariants}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/20 to-accent/20 text-primary px-4 py-2 rounded-full w-fit mb-6 border border-primary/30"
              >
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span className="text-sm font-semibold">
                  Smart Contract Verified • Secure DeFi Platform
                </span>
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight"
              >
                <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                  Earn Up to 24%
                </span>
                <br />
                <span className="text-foreground">Fixed Returns on Your Crypto</span>
              </motion.h1>

              <motion.p
                variants={itemVariants}
                className="text-xl text-muted-foreground mb-8 leading-relaxed max-w-xl"
              >
                Lock your funds for as little as 1 day. Transparent, verified smart contracts
                on BSC. Your deposits power leveraged trading strategies on Venus Protocol and
                PancakeSwap.
              </motion.p>

              <motion.div variants={itemVariants} className="flex flex-wrap gap-3">
                <Link to="/app/dashboard">
                  <Button size="lg" className="rounded-xl group">
                    Start Earning
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <ReturnsCalculator />
                <Link to="/how-it-works">
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-xl border-primary text-primary hover:bg-primary/10"
                  >
                    How It Works
                  </Button>
                </Link>
              </motion.div>

              <motion.div
                variants={itemVariants}
                className="grid grid-cols-3 gap-6 mt-12 pt-12 border-t border-border/50"
              >
                <div className="text-center md:text-left">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-primary" />
                    <p className="text-4xl font-bold text-primary">4x</p>
                  </div>
                  <p className="text-sm text-muted-foreground">Max Leverage</p>
                </div>
                <div className="text-center md:text-left">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    <p className="text-4xl font-bold text-primary">$1</p>
                  </div>
                  <p className="text-sm text-muted-foreground">Min Deposit</p>
                </div>
                <div className="text-center md:text-left">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    <p className="text-4xl font-bold text-primary">24%</p>
                  </div>
                  <p className="text-sm text-muted-foreground">Max Return</p>
                </div>
              </motion.div>
            </div>

            {/* Right Visual */}
            <motion.div
              variants={itemVariants}
              className="relative h-96 md:h-full hidden md:block"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl blur-2xl" />
              <div className="relative z-10 h-full flex items-center justify-center">
                <motion.div
                  animate={{ y: [0, 20, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="w-64 h-80 bg-card border border-border rounded-2xl shadow-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-sm text-muted-foreground">Portfolio Value</p>
                    <p className="text-3xl font-bold text-primary mt-2">
                      $12,450
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="bg-primary/10 rounded-xl p-4">
                      <p className="text-xs text-muted-foreground mb-1">
                        Monthly Earnings
                      </p>
                      <p className="text-2xl font-bold text-primary">+$245.50</p>
                    </div>
                    <div className="bg-accent/10 rounded-xl p-4">
                      <p className="text-xs text-muted-foreground mb-1">
                        Referral Bonus
                      </p>
                      <p className="text-lg font-bold text-accent">+$82.35</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Platform Stats Section */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-12"
          >
            <motion.h2
              variants={itemVariants}
              className="text-3xl md:text-4xl font-bold mb-4"
            >
              Platform Statistics
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-muted-foreground max-w-2xl mx-auto"
            >
              Real-time data from our verified smart contracts
            </motion.p>
          </motion.div>

          <PlatformStats variant="full" />

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center text-xs text-muted-foreground mt-8"
          >
            All statistics are computed from on-chain data and updated in real-time.{" "}
            <a href="#" className="text-primary hover:underline">
              Verify on BSCScan →
            </a>
          </motion.p>
        </div>
      </section>

      {/* Plans Section */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <motion.h2
              variants={itemVariants}
              className="text-4xl md:text-5xl font-bold mb-6"
            >
              Choose Your Return Plan
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-xl text-muted-foreground max-w-2xl mx-auto"
            >
              Lock your funds for as little as 1 day or up to 28 days. The longer you lock, the higher your returns.
            </motion.p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid md:grid-cols-3 gap-8"
          >
            {DEPOSIT_PLANS.map((plan, idx) => (
              <motion.div
                key={plan.id}
                variants={itemVariants}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
                className={`relative group rounded-2xl border transition-all duration-300 overflow-hidden ${
                  idx === 2
                    ? "border-primary bg-gradient-to-br from-primary/5 to-accent/5 shadow-xl scale-105 md:scale-100"
                    : "border-border bg-card hover:border-primary/50"
                }`}
              >
                {/* Background gradient */}
                <div
                  className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                    idx === 2
                      ? "bg-gradient-to-br from-primary/20 to-accent/20"
                      : "bg-gradient-to-br from-primary/10 to-accent/10"
                  }`}
                />

                {/* Badge */}
                {plan.badge && (
                  <div className="absolute top-0 right-0 bg-primary text-primary-foreground px-4 py-1 text-xs font-semibold rounded-bl-xl">
                    {plan.badge}
                  </div>
                )}

                <div className="relative z-10 p-8">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-muted-foreground mb-6 text-sm min-h-10">
                    {plan.description}
                  </p>

                  <div className="mb-8">
                    <p className="text-sm text-muted-foreground mb-2">
                      Fixed Return
                    </p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-5xl font-bold text-primary">
                        {plan.returnRate.toFixed(1)}
                      </span>
                      <span className="text-xl text-muted-foreground">%</span>
                    </div>
                  </div>

                  <div className="space-y-3 mb-8 pb-8 border-b border-border">
                    <div className="flex items-center gap-2 text-sm">
                      <Lock className="w-4 h-4 text-primary" />
                      <span>
                        {plan.duration === 0
                          ? "Flexible Withdrawal"
                          : `${plan.duration}-Day Lock-up`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <DollarSign className="w-4 h-4 text-primary" />
                      <span>Min: {plan.minDeposit} {plan.minDeposit < 5 ? "BNB" : "BNB"}</span>
                    </div>
                  </div>

                  <Link to="/app/dashboard" className="block">
                    <Button
                      className={`w-full rounded-xl ${
                        idx === 2 ? "" : "border-primary text-primary"
                      }`}
                      variant={idx === 2 ? "default" : "outline"}
                    >
                      Start Investing
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Security & Trust Section */}
      <section className="py-24 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <motion.h2
              variants={itemVariants}
              className="text-4xl md:text-5xl font-bold mb-6"
            >
              Secure & Transparent
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-xl text-muted-foreground max-w-2xl mx-auto"
            >
              Your funds are protected by verified smart contracts, established DeFi protocols,
              and transparent on-chain operations
            </motion.p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid md:grid-cols-3 gap-8 mb-12"
          >
            <motion.div
              variants={itemVariants}
              className="bg-card border border-border rounded-2xl p-8 text-center hover:border-primary/50 transition-all duration-300"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <BadgeCheck className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">Verified Contracts</h3>
              <p className="text-muted-foreground">
                Our smart contracts are verified and publicly viewable on BSCScan,
                ensuring complete transparency of all operations.
              </p>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="bg-card border border-border rounded-2xl p-8 text-center hover:border-primary/50 transition-all duration-300"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Shield className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">Battle-Tested Protocols</h3>
              <p className="text-muted-foreground">
                Built on Venus Protocol and PancakeSwap, two of the most established
                and secure DeFi protocols on Binance Smart Chain.
              </p>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="bg-card border border-border rounded-2xl p-8 text-center hover:border-primary/50 transition-all duration-300"
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Lock className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">Decentralized Execution</h3>
              <p className="text-muted-foreground">
                TP/SL positions can be executed by anyone, ensuring your returns are
                processed even if our team is unavailable.
              </p>
            </motion.div>
          </motion.div>

          {/* Additional Security Features */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="bg-card border border-border rounded-2xl p-8 md:p-12"
          >
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h3 className="text-2xl font-bold mb-6">How BitFlux Works</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Transparent On-Chain</p>
                      <p className="text-sm text-muted-foreground">
                        All operations verifiable on BSCScan blockchain explorer
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Leveraged Trading</p>
                      <p className="text-sm text-muted-foreground">
                        Up to 4x leverage using Venus Protocol and PancakeSwap
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Fixed Returns</p>
                      <p className="text-sm text-muted-foreground">
                        Guaranteed returns based on your chosen lock period
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-semibold">Multi-Level Rewards</p>
                      <p className="text-sm text-muted-foreground">
                        Earn up to 24% of referred users' profits across 6 levels
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl p-8 aspect-square flex items-center justify-center">
                  <div className="text-center">
                    <Shield className="w-24 h-24 text-primary mx-auto mb-4" />
                    <p className="text-2xl font-bold">Verified</p>
                    <p className="text-muted-foreground">BSC Smart Contracts</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <motion.h2
              variants={itemVariants}
              className="text-4xl md:text-5xl font-bold mb-6"
            >
              How It Works
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-xl text-muted-foreground max-w-2xl mx-auto"
            >
              Start earning in 3 simple steps with flexible lock periods
            </motion.p>
          </motion.div>

          {/* Duration Options */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="flex flex-wrap justify-center gap-4 mb-16"
          >
            {[
              { duration: "1 Day", returnRate: "0.4%", badge: "Quick Return" },
              { duration: "8 Days", returnRate: "4%", badge: "Popular" },
              { duration: "28 Days", returnRate: "24%", badge: "Highest Yield" },
            ].map((option, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="bg-card border border-border rounded-xl px-6 py-4 hover:border-primary/50 transition-all duration-300"
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-bold">{option.duration}</p>
                    <p className="text-sm text-muted-foreground">{option.badge}</p>
                  </div>
                  <div className="ml-4 pl-4 border-l border-border">
                    <p className="text-2xl font-bold text-primary">{option.returnRate}</p>
                    <p className="text-xs text-muted-foreground">Return</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid md:grid-cols-3 gap-8 relative"
          >
            {/* Connector lines */}
            <div className="hidden md:block absolute top-32 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-30" />

            {[
              {
                step: "1",
                title: "Connect & Deposit",
                description: "Link your wallet and deposit BNB or USDT into your chosen plan",
                icon: Zap,
              },
              {
                step: "2",
                title: "Earn Guaranteed Returns",
                description:
                  "Watch your balance grow with fixed returns throughout the plan duration",
                icon: TrendingUp,
              },
              {
                step: "3",
                title: "Withdraw & Earn",
                description:
                  "Collect your principal + earnings and share your referral link to earn more",
                icon: DollarSign,
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={idx}
                  variants={itemVariants}
                  className="relative z-10 flex flex-col items-center text-center"
                >
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mb-6 text-primary-foreground text-2xl font-bold shadow-lg"
                  >
                    <Icon className="w-10 h-10" />
                  </motion.div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Referral Program Section */}
      <section className="py-24 bg-gradient-to-br from-accent/5 via-background to-primary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <motion.h2
              variants={itemVariants}
              className="text-4xl md:text-5xl font-bold mb-6"
            >
              Multi-Level Referral Program
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-xl text-muted-foreground max-w-2xl mx-auto"
            >
              Earn up to 24% of your referrals' profits across 6 levels. Build your network and earn passive income.
            </motion.p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid md:grid-cols-2 gap-12 items-center mb-12"
          >
            {/* Left: Referral Levels */}
            <div className="space-y-3">
              {[
                { level: 1, percentage: 10, color: "from-primary to-accent", users: "Direct Referrals" },
                { level: 2, percentage: 5, color: "from-accent to-primary", users: "Your Referrals' Referrals" },
                { level: 3, percentage: 4, color: "from-primary to-accent", users: "Level 3 Network" },
                { level: 4, percentage: 3, color: "from-accent to-primary", users: "Level 4 Network" },
                { level: 5, percentage: 2, color: "from-primary to-accent", users: "Level 5 Network" },
                { level: 6, percentage: 1, color: "from-accent to-primary", users: "Level 6 Network" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  variants={itemVariants}
                  whileHover={{ x: 8 }}
                  className="bg-card border border-border rounded-xl p-4 hover:border-primary/50 transition-all duration-300"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-full flex items-center justify-center text-white font-bold text-lg`}>
                        L{item.level}
                      </div>
                      <div>
                        <p className="font-semibold">Level {item.level}</p>
                        <p className="text-sm text-muted-foreground">{item.users}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">{item.percentage}%</p>
                      <p className="text-xs text-muted-foreground">Commission</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Right: Visual & Benefits */}
            <motion.div variants={itemVariants} className="space-y-6">
              {/* Stats Card */}
              <div className="bg-card border border-border rounded-2xl p-8">
                <div className="text-center mb-6">
                  <Users className="w-16 h-16 text-primary mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2">Build Your Network</h3>
                  <p className="text-muted-foreground">
                    Share your referral link and earn from 6 levels of referrals
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-primary/10 rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-primary">24%</p>
                    <p className="text-sm text-muted-foreground">Total Rewards</p>
                  </div>
                  <div className="bg-accent/10 rounded-xl p-4 text-center">
                    <p className="text-3xl font-bold text-accent">6</p>
                    <p className="text-sm text-muted-foreground">Levels Deep</p>
                  </div>
                </div>
              </div>

              {/* How It Works */}
              <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-6 border border-primary/20">
                <h4 className="font-bold mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  How Referral Rewards Work
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-muted-foreground">
                      Earn commission from your referrals' <strong>profits</strong>, not deposits
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-muted-foreground">
                      Rewards accumulate automatically and can be claimed anytime
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-muted-foreground">
                      No limit on how many people you can refer
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Comparison Table Section */}
      <section className="py-24 bg-background">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <motion.h2
              variants={itemVariants}
              className="text-4xl md:text-5xl font-bold mb-6"
            >
              Why Choose BitFlux?
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-xl text-muted-foreground max-w-2xl mx-auto"
            >
              See how BitFlux compares to traditional savings options
            </motion.p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="bg-card border border-border rounded-2xl overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-primary/5">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold">Feature</th>
                    <th className="px-6 py-4 text-center font-semibold">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-primary">BitFlux</span>
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      </div>
                    </th>
                    <th className="px-6 py-4 text-center font-semibold text-muted-foreground">
                      Traditional Banks
                    </th>
                    <th className="px-6 py-4 text-center font-semibold text-muted-foreground">
                      Other DeFi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  <tr className="hover:bg-accent/5">
                    <td className="px-6 py-4 font-medium">Fixed Returns</td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-primary font-bold">0.4% - 24%</span>
                    </td>
                    <td className="px-6 py-4 text-center text-muted-foreground">0.5% - 2%</td>
                    <td className="px-6 py-4 text-center text-muted-foreground">Variable</td>
                  </tr>
                  <tr className="hover:bg-accent/5">
                    <td className="px-6 py-4 font-medium">Lock Period</td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-primary font-bold">1-28 days</span>
                    </td>
                    <td className="px-6 py-4 text-center text-muted-foreground">12+ months</td>
                    <td className="px-6 py-4 text-center text-muted-foreground">Varies</td>
                  </tr>
                  <tr className="hover:bg-accent/5">
                    <td className="px-6 py-4 font-medium">Withdrawal Time</td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-primary font-bold">Instant</span>
                    </td>
                    <td className="px-6 py-4 text-center text-muted-foreground">1-3 days</td>
                    <td className="px-6 py-4 text-center text-muted-foreground">Hours</td>
                  </tr>
                  <tr className="hover:bg-accent/5">
                    <td className="px-6 py-4 font-medium">Referral Program</td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle2 className="w-5 h-5 text-primary mx-auto" />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-2xl text-muted-foreground">×</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-muted-foreground">Limited</span>
                    </td>
                  </tr>
                  <tr className="hover:bg-accent/5">
                    <td className="px-6 py-4 font-medium">Security Audit</td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle2 className="w-5 h-5 text-primary mx-auto" />
                    </td>
                    <td className="px-6 py-4 text-center text-muted-foreground">FDIC</td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-muted-foreground">Varies</span>
                    </td>
                  </tr>
                  <tr className="hover:bg-accent/5">
                    <td className="px-6 py-4 font-medium">24/7 Access</td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle2 className="w-5 h-5 text-primary mx-auto" />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-2xl text-muted-foreground">×</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <CheckCircle2 className="w-5 h-5 text-muted-foreground mx-auto" />
                    </td>
                  </tr>
                  <tr className="hover:bg-accent/5">
                    <td className="px-6 py-4 font-medium">Minimum Deposit</td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-primary font-bold">$1</span>
                    </td>
                    <td className="px-6 py-4 text-center text-muted-foreground">$1,000+</td>
                    <td className="px-6 py-4 text-center text-muted-foreground">Varies</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="bg-primary/5 px-6 py-4 border-t border-border">
              <div className="flex items-center justify-center gap-2 text-sm">
                <Shield className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">
                  All operations are transparent and verified on BSC blockchain
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid md:grid-cols-2 gap-12 items-center"
          >
            <motion.div variants={itemVariants}>
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                About BITFLUX
              </h2>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                BITFLUX is a decentralized margin trading vault built on Binance Smart Chain.
                We pool user deposits to execute leveraged trades on Venus Protocol and
                PancakeSwap, sharing fixed returns with depositors.
              </p>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Our smart contracts are verified and transparent. Depositors earn guaranteed
                returns based on lock periods, while our public TP/SL system ensures positions
                are managed efficiently by the community.
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <Shield className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Verified Smart Contracts</h4>
                    <p className="text-sm text-muted-foreground">
                      All contracts publicly verified on BSCScan
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Public TP/SL Execution</h4>
                    <p className="text-sm text-muted-foreground">
                      Anyone can execute positions, earning gas rewards
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
            <motion.div variants={itemVariants} className="relative h-96 hidden md:block">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl" />
              <div className="relative z-10 h-full flex items-center justify-center">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Max Leverage", value: "4x" },
                    { label: "Min Deposit", value: "$1" },
                    { label: "Lock Periods", value: "1-28d" },
                    { label: "Max Return", value: "24%" },
                  ].map((stat, idx) => (
                    <motion.div
                      key={idx}
                      animate={{ y: [0, 10, 0] }}
                      transition={{ duration: 3, repeat: Infinity, delay: idx * 0.2 }}
                      className="bg-card border border-border rounded-xl p-4 text-center"
                    >
                      <p className="text-sm text-muted-foreground mb-2">{stat.label}</p>
                      <p className="text-2xl font-bold text-primary">{stat.value}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 bg-card">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <motion.h2
              variants={itemVariants}
              className="text-4xl md:text-5xl font-bold mb-6"
            >
              Frequently Asked Questions
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-xl text-muted-foreground"
            >
              Everything you need to know about BITFLUX
            </motion.p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            <Accordion type="single" collapsible className="space-y-4">
              {faqItems.map((item) => (
                <motion.div
                  key={item.id}
                  variants={itemVariants}
                  className="border border-border rounded-xl overflow-hidden"
                >
                  <AccordionItem value={item.id} className="border-none">
                    <AccordionTrigger className="hover:bg-primary/5 px-6 py-4">
                      <span className="text-lg font-semibold text-left">
                        {item.question}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-4 text-muted-foreground">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </section>

      {/* Live Activity Feed */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="bg-gradient-to-br from-primary/5 to-accent/5 border border-border rounded-2xl p-8"
          >
            <h3 className="text-2xl font-bold text-center mb-2">Platform Activity</h3>
            <p className="text-xs text-center text-muted-foreground mb-6">Example activity - Real-time data coming soon</p>
            <div className="space-y-4 max-w-3xl mx-auto">
              {[
                { user: "0x7f2d...a3c9", action: "deposited", amount: "5.2 BNB", plan: "Premium", time: "2 minutes ago" },
                { user: "0x9a3f...b1d4", action: "withdrew", amount: "$12,450", plan: "Standard", time: "8 minutes ago" },
                { user: "0x4e1c...f7a2", action: "earned", amount: "$890 referral bonus", plan: "Level 3", time: "15 minutes ago" },
                { user: "0x2b8d...c5e6", action: "deposited", amount: "10,000 USDT", plan: "Flexible", time: "23 minutes ago" },
              ].map((activity, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex items-center justify-between bg-card border border-border rounded-xl p-4 hover:border-primary/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    <span className="font-mono text-sm">{activity.user}</span>
                    <span className="text-muted-foreground">{activity.action}</span>
                    <span className="font-semibold text-primary">{activity.amount}</span>
                    <span className="text-sm text-muted-foreground hidden sm:inline">
                      ({activity.plan})
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-primary/10 via-background to-accent/10 border-y border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            <motion.h2 variants={itemVariants} className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Start Earning?
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto"
            >
              Deposit your crypto and start earning fixed-rate returns with transparent, verified smart contracts
            </motion.p>
            <motion.div variants={itemVariants} className="flex gap-4 justify-center">
              <Link to="/app/dashboard">
                <Button size="lg" className="rounded-xl">
                  Connect Wallet Now
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Sticky CTA Button */}
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{
          y: showStickyCTA ? 0 : 100,
          opacity: showStickyCTA ? 1 : 0,
        }}
        transition={{ duration: 0.3 }}
        className="fixed bottom-8 right-8 z-50"
      >
        <Link to="/app/dashboard">
          <Button
            size="lg"
            className="rounded-full shadow-2xl hover:scale-105 transition-transform duration-200 flex items-center gap-2 px-8 py-6"
          >
            <Sparkles className="w-5 h-5" />
            <span className="font-bold">Start Earning Today</span>
            <ArrowRight className="w-5 h-5" />
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}

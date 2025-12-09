import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check, LogOut, Wallet as WalletIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mockWallet } from "@/utils/mockData";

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

export default function Profile() {
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    await navigator.clipboard.writeText(mockWallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full bg-background min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-12"
        >
          <motion.div variants={itemVariants}>
            <h1 className="text-4xl font-bold mb-2">Profile</h1>
            <p className="text-muted-foreground">
              Manage your account settings and wallet
            </p>
          </motion.div>
        </motion.div>

        {/* Wallet Card */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/30 rounded-2xl p-8 mb-12"
        >
          <motion.div variants={itemVariants}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center text-primary">
                <WalletIcon className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold">Connected Wallet</h2>
            </div>

            <div className="bg-card border border-border rounded-xl p-6 mb-6">
              <p className="text-sm text-muted-foreground mb-2">
                Wallet Address
              </p>
              <div className="flex items-center gap-3">
                <code className="flex-1 text-sm font-mono bg-muted/50 px-4 py-3 rounded-lg">
                  {mockWallet.address}
                </code>
                <Button
                  onClick={copyAddress}
                  size="sm"
                  variant="outline"
                  className="rounded-lg"
                >
                  {copied ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-xs text-muted-foreground mb-2">
                  BNB Balance
                </p>
                <p className="text-2xl font-bold">{mockWallet.balance} BNB</p>
              </div>
              <div className="bg-card border border-border rounded-xl p-4">
                <p className="text-xs text-muted-foreground mb-2">
                  USDC Balance
                </p>
                <p className="text-2xl font-bold">
                  ${mockWallet.balanceUSDC.toLocaleString()}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full rounded-xl border-primary text-primary hover:bg-primary/10"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Disconnect Wallet
            </Button>
          </motion.div>
        </motion.div>

        {/* Save Changes */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          className="flex gap-4"
        >
          <Button size="lg" className="flex-1 rounded-xl">
            Save Changes
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="flex-1 rounded-xl border-primary text-primary"
          >
            Cancel
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

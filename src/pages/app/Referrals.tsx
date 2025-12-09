import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Copy, Check, Users, TrendingUp, Gift, Share2, QrCode, Download, Loader2, AlertCircle, Printer } from "lucide-react";
import { useAccount } from "wagmi";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import QRCodeLib from "qrcode";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useReferrals } from "@/hooks/useReferrals";
import { ReferralLeaderboard } from "@/components/ReferralLeaderboard";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { REFETCH_INTERVALS } from "@/lib/constants";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function QRCodeDialog({ referralLink }: { referralLink: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const hasGeneratedRef = useRef(false);

  // Generate QR code when dialog opens
  useEffect(() => {
    if (!open || !referralLink || !canvasRef.current) {
      return;
    }

    // Prevent double generation
    if (hasGeneratedRef.current) {
      return;
    }

    hasGeneratedRef.current = true;
    const canvas = canvasRef.current;

    console.log("Generating QR code for:", referralLink);
    console.log("Canvas size:", canvas.width, "x", canvas.height);

    // Generate QR code
    QRCodeLib.toCanvas(
      canvas,
      referralLink,
      {
        width: 300,
        margin: 2,
        color: {
          dark: "#0d9488", // Teal color
          light: "#ffffff",
        },
        errorCorrectionLevel: "H", // High error correction for logo overlay
      },
      (error) => {
        if (error) {
          console.error("QR Code generation error:", error);
          toast.error("Failed to generate QR code");
          hasGeneratedRef.current = false;
          return;
        }

        console.log("QR code base generated successfully");

        // Add logo to center
        requestAnimationFrame(() => {
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            console.error("Could not get canvas context");
            return;
          }

          // Draw a white circle in the center for the logo background
          const centerX = canvas.width / 2;
          const centerY = canvas.height / 2;
          const logoSize = 50;

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(centerX, centerY, logoSize / 2 + 5, 0, 2 * Math.PI);
          ctx.fill();

          // Draw a teal border around the logo area
          ctx.strokeStyle = "#0d9488";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(centerX, centerY, logoSize / 2 + 5, 0, 2 * Math.PI);
          ctx.stroke();

          // Add "BF" text in the center as logo
          ctx.fillStyle = "#0d9488";
          ctx.font = "bold 28px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("BF", centerX, centerY);

          // Store the data URL for sharing
          const dataUrl = canvas.toDataURL("image/png");
          setQrDataUrl(dataUrl);
          console.log("Logo added to QR code, data URL length:", dataUrl.length);
        });
      }
    );
  }, [open, referralLink]);

  // Reset when dialog opens/closes
  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      // Reset for next open
      hasGeneratedRef.current = false;
      setQrDataUrl("");
    }
  };

  const downloadQRCode = () => {
    if (canvasRef.current) {
      const url = canvasRef.current.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = "bitflux-referral-qr.png";
      link.href = url;
      link.click();
      toast.success("QR code downloaded!");
    }
  };

  const printQRCode = () => {
    if (!canvasRef.current) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Please allow pop-ups to print");
      return;
    }

    const imageUrl = canvasRef.current.toDataURL("image/png");
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>BitFlux Referral QR Code</title>
          <style>
            body {
              margin: 0;
              padding: 20px;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              font-family: system-ui, -apple-system, sans-serif;
            }
            h1 {
              color: #0d9488;
              margin-bottom: 10px;
            }
            p {
              color: #666;
              margin-bottom: 20px;
            }
            img {
              border: 2px solid #0d9488;
              border-radius: 12px;
              padding: 20px;
              background: white;
            }
            .footer {
              margin-top: 20px;
              font-size: 12px;
              color: #999;
            }
            @media print {
              body {
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <h1>BitFlux Referral QR Code</h1>
          <p>Scan to join BitFlux and start earning!</p>
          <img src="${imageUrl}" alt="Referral QR Code" />
          <div class="footer">
            <p>${referralLink}</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();

    // Wait for image to load then print
    printWindow.onload = () => {
      printWindow.print();
    };
  };

  const shareQROnTwitter = () => {
    const text = encodeURIComponent(
      "🚀 Join me on BITFLUX! Scan my QR code or use my referral link to start earning rewards:"
    );
    const url = encodeURIComponent(referralLink);
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      "_blank",
      "width=550,height=420"
    );
  };

  const shareQROnTelegram = () => {
    const text = encodeURIComponent(
      `🚀 Join me on BITFLUX and start earning rewards!\n\n${referralLink}`
    );
    window.open(
      `https://t.me/share/url?url=${referralLink}&text=${text}`,
      "_blank",
      "width=550,height=420"
    );
  };

  const copyQRImage = async () => {
    if (!canvasRef.current) return;

    try {
      const canvas = canvasRef.current;
      canvas.toBlob(async (blob) => {
        if (!blob) return;

        try {
          await navigator.clipboard.write([
            new ClipboardItem({
              "image/png": blob,
            }),
          ]);
          toast.success("QR code image copied to clipboard!");
        } catch (err) {
          console.error("Failed to copy image:", err);
          toast.error("Failed to copy image. Try downloading instead.");
        }
      });
    } catch (err) {
      console.error("Failed to copy:", err);
      toast.error("Failed to copy QR code");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="rounded-xl border-primary text-primary flex-1">
          <QrCode className="w-4 h-4 mr-2" />
          QR Code
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Referral QR Code</DialogTitle>
          <DialogDescription>
            Share this QR code with friends to quickly refer them
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center gap-6 py-4">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <canvas ref={canvasRef} width={300} height={300} />
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2 w-full">
            <Button
              onClick={downloadQRCode}
              className="rounded-xl"
              variant="outline"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button
              onClick={printQRCode}
              className="rounded-xl"
              variant="outline"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
            <Button
              onClick={copyQRImage}
              className="rounded-xl"
              variant="outline"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy Image
            </Button>
            <Button
              onClick={shareQROnTwitter}
              className="rounded-xl"
              variant="outline"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Twitter
            </Button>
          </div>

          {/* Info text */}
          <p className="text-xs text-center text-muted-foreground px-4">
            High quality QR code with error correction. Works even if partially obscured.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Referrals() {
  const { address, isConnected } = useAccount();
  const {
    referralLink,
    totalReferrals,
    levelStats,
    formattedEarnings,
    referralData,
    hasReferrer,
    totalEarnings,
    isLoading,
  } = useReferrals();

  const [copied, setCopied] = useState(false);

  // Fetch referrer's profile to get their referral code
  const { data: referrerProfile } = useQuery({
    queryKey: ["referrerProfile", referralData.referrer],
    queryFn: async () => {
      if (!referralData.referrer) return null;
      try {
        return await apiClient.getUserProfile(referralData.referrer);
      } catch (error) {
        console.error("Failed to fetch referrer profile:", error);
        return null;
      }
    },
    enabled: !!referralData.referrer && hasReferrer,
    refetchInterval: REFETCH_INTERVALS.USER_STATS,
  });

  const copyToClipboard = async () => {
    if (!referralLink) return;
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnTwitter = () => {
    if (!referralLink) return;
    const text = encodeURIComponent(
      "🚀 Join me on BITFLUX and start earning rewards! Use my referral link to get started:"
    );
    const url = encodeURIComponent(referralLink);
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      "_blank",
      "width=550,height=420"
    );
  };

  const shareOnTelegram = () => {
    if (!referralLink) return;
    const text = encodeURIComponent(
      "🚀 Join me on BITFLUX and start earning rewards!"
    );
    const url = encodeURIComponent(referralLink);
    window.open(
      `https://t.me/share/url?url=${url}&text=${text}`,
      "_blank",
      "width=550,height=420"
    );
  };

  // Redirect to dashboard if not connected
  if (!isConnected) {
    return (
      <div className="w-full bg-background min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
          <p className="text-muted-foreground mb-8">
            Please connect your wallet to access referral features
          </p>
        </div>
      </div>
    );
  }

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
            <h1 className="text-4xl font-bold mb-2">Referral Program</h1>
            <p className="text-muted-foreground">
              Earn more by referring friends to BITFLUX
            </p>
          </motion.div>
        </motion.div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {/* Referral Link Section */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/30 rounded-2xl p-8 mb-12"
        >
          <motion.div variants={itemVariants}>
            <h2 className="text-2xl font-bold mb-6">Your Referral Link</h2>
            <div className="flex gap-3 mb-6">
              <div className="flex-1 bg-card border border-border rounded-xl px-4 py-3 text-sm font-mono overflow-x-auto">
                {referralLink}
              </div>
              <Button
                onClick={copyToClipboard}
                size="lg"
                className="rounded-xl flex-shrink-0"
              >
                {copied ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="rounded-xl border-primary text-primary"
                onClick={copyToClipboard}
              >
                {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                {copied ? "Copied!" : "Copy Link"}
              </Button>
              <QRCodeDialog referralLink={referralLink} />
              <Button
                variant="outline"
                className="rounded-xl border-primary text-primary"
                onClick={shareOnTwitter}
              >
                <Share2 className="w-4 h-4 mr-2" />
                Twitter
              </Button>
              <Button
                variant="outline"
                className="rounded-xl border-primary text-primary"
                onClick={shareOnTelegram}
              >
                <Share2 className="w-4 h-4 mr-2" />
                Telegram
              </Button>
            </div>
          </motion.div>
        </motion.div>

        {/* Earnings Overview */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-4 gap-6 mb-12"
        >
          <motion.div
            variants={itemVariants}
            className="bg-card border border-border rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">Total Earned</p>
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <p className="text-3xl font-bold text-primary">{formattedEarnings} USDT</p>
            <p className="text-xs text-muted-foreground mt-2">All time earnings</p>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="bg-card border border-border rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">Available to Claim</p>
              <Gift className="w-5 h-5 text-primary" />
            </div>
            <p className="text-3xl font-bold text-primary">{formattedEarnings} USDT</p>
            <p className="text-xs text-muted-foreground mt-2">
              Claimed with deposits
            </p>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="bg-card border border-border rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">Total Referrals</p>
              <Users className="w-5 h-5 text-primary" />
            </div>
            <p className="text-3xl font-bold text-primary">{totalReferrals}</p>
            <p className="text-xs text-muted-foreground mt-2">Active referrals</p>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/30 rounded-2xl p-6"
          >
            <p className="text-sm font-semibold mb-2">Your Referrer</p>
            {hasReferrer ? (
              <p className="text-xs font-mono text-muted-foreground break-all">
                {referrerProfile?.referral_code || referralData.referrer}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">No referrer</p>
            )}
          </motion.div>
        </motion.div>

        {/* Earnings by Level */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="bg-card border border-border rounded-2xl p-6 mb-12"
        >
          <h2 className="text-2xl font-bold mb-6">Earnings by Level</h2>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead>Level</TableHead>
                  <TableHead>Total Referrals</TableHead>
                  <TableHead>Commission</TableHead>
                  <TableHead>Earnings</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Loading levels...</p>
                    </TableCell>
                  </TableRow>
                ) : levelStats.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8">
                      <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                      <p className="text-sm text-muted-foreground">No level data available</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  levelStats.map((level, idx) => (
                    <motion.tr
                      key={level.level}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="border-border hover:bg-primary/5"
                    >
                      <TableCell className="font-bold">Level {level.level}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="rounded-lg">
                          {level.totalReferrals}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-semibold">{level.commission.toFixed(1)}%</TableCell>
                      <TableCell className="text-success font-bold">
                        ${level.earnings.toFixed(2)} USDT
                      </TableCell>
                    </motion.tr>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </motion.div>

        {/* Referral Leaderboard */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <ReferralLeaderboard
            userAddress={address}
            userReferrals={totalReferrals}
            userEarnings={totalEarnings}
          />
        </motion.div>

        {/* Your Referral Stats */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="bg-card border border-border rounded-2xl p-6 mt-12"
        >
          <h2 className="text-2xl font-bold mb-6">Your Referral Summary</h2>
          <div className="space-y-4">
            <motion.div
              variants={itemVariants}
              className="flex items-center justify-between p-4 rounded-xl border bg-primary/10 border-primary/30"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold">Your Performance</p>
                  <p className="text-xs text-muted-foreground">
                    {totalReferrals} direct referral{totalReferrals !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-primary text-xl">{formattedEarnings} USDT</p>
                <p className="text-xs text-muted-foreground">Total Earned</p>
              </div>
            </motion.div>

            <div className="bg-muted/30 rounded-xl p-4">
              <p className="text-sm font-semibold mb-2">How It Works</p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Share your referral link with friends</li>
                <li>• Earn commissions on 6 levels of referrals</li>
                <li>• Rewards are paid automatically with withdrawals</li>
                <li>• Higher levels = Lower commission rates</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

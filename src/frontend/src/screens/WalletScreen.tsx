import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, Copy, Share2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Transaction } from "../backend.d";
import { useCallerProfile, useTransactions } from "../hooks/useQueries";

const SKEL_KEYS = ["sk-a", "sk-b", "sk-c", "sk-d", "sk-e"];

function AnimatedCounter({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const prev = useRef(0);

  useEffect(() => {
    const start = prev.current;
    const end = value;
    if (start === end) return;
    let startTime: number | null = null;
    const duration = 800;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(step);
      else prev.current = end;
    };
    requestAnimationFrame(step);
  }, [value]);

  return <>{display.toLocaleString()}</>;
}

function txTypeLabel(type: string) {
  switch (type.toLowerCase()) {
    case "challenge":
    case "challenge_complete":
      return { label: "Challenge", emoji: "⚡", color: "oklch(80% 0.2 195)" };
    case "referral":
      return {
        label: "Referral Bonus",
        emoji: "👥",
        color: "oklch(65% 0.25 300)",
      };
    case "streak_bonus":
    case "streak":
      return { label: "Streak Bonus", emoji: "🔥", color: "oklch(85% 0.2 90)" };
    case "bonus":
      return { label: "Bonus", emoji: "🎉", color: "oklch(75% 0.22 25)" };
    default:
      return { label: type, emoji: "🪙", color: "oklch(80% 0.2 195)" };
  }
}

function relativeTime(timestamp: bigint): string {
  const ms = Number(timestamp / BigInt(1_000_000));
  const diff = Date.now() - ms;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

export default function WalletScreen() {
  const { data: profile, isLoading: profileLoading } = useCallerProfile();
  const { data: transactions, isLoading: txLoading } = useTransactions();
  const [copied, setCopied] = useState(false);

  const coinBalance = profile ? Number(profile.coinBalance) : 0;
  const totalEarned = profile ? Number(profile.totalEarned) : 0;
  const referralCode = profile?.referralCode ?? "";

  const copyReferral = () => {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    toast.success("Referral code copied! ⚡");
    setTimeout(() => setCopied(false), 2000);
  };

  const shareReferral = () => {
    const msg = `Join CashStorm Surge with my code: ${referralCode}! Earn coins by completing micro-challenges ⚡`;
    if (navigator.share) {
      navigator.share({ text: msg, title: "CashStorm Surge" }).catch(() => {});
    } else {
      navigator.clipboard.writeText(msg);
      toast.success("Share message copied!");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen px-4 py-6"
    >
      <div className="mb-6">
        <h1 className="text-3xl font-display font-black">
          <span className="neon-glow-purple text-accent">COIN</span>{" "}
          <span className="text-foreground">VAULT</span>
        </h1>
        <p className="text-muted-foreground text-sm">
          Your earnings &amp; history
        </p>
      </div>

      {/* Balance card */}
      <div
        className="rounded-3xl p-6 mb-5 relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, oklch(14% 0.04 260), oklch(10% 0.03 260))",
          border: "1px solid oklch(80% 0.2 195 / 0.3)",
          boxShadow:
            "0 0 40px oklch(80% 0.2 195 / 0.15), inset 0 0 40px oklch(80% 0.2 195 / 0.04)",
        }}
      >
        <div
          className="absolute -right-10 -top-10 w-40 h-40 rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(oklch(80% 0.2 195 / 0.15), transparent 70%)",
          }}
        />
        <p className="text-muted-foreground text-sm uppercase tracking-widest mb-1">
          Current Balance
        </p>
        {profileLoading ? (
          <Skeleton className="h-14 w-48 mb-2" />
        ) : (
          <div
            className="text-5xl font-black font-mono mb-2"
            style={{
              color: "oklch(80% 0.2 195)",
              textShadow: "0 0 30px oklch(80% 0.2 195 / 0.5)",
            }}
            data-ocid="wallet.card"
          >
            <AnimatedCounter value={coinBalance} />
            <span className="text-2xl ml-1">⚡</span>
          </div>
        )}
        <div
          className="h-px mb-4"
          style={{ background: "oklch(80% 0.2 195 / 0.15)" }}
        />
        <div className="flex gap-6">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">
              Total Earned
            </p>
            {profileLoading ? (
              <Skeleton className="h-6 w-24 mt-1" />
            ) : (
              <p
                className="font-black font-mono text-lg"
                style={{ color: "oklch(65% 0.25 300)" }}
              >
                {totalEarned.toLocaleString()} ⚡
              </p>
            )}
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">
              This Month
            </p>
            <p className="font-black font-mono text-lg text-foreground">
              {Math.min(totalEarned, 9999).toLocaleString()} ⚡
            </p>
          </div>
        </div>
      </div>

      {/* Transactions */}
      <div className="mb-5">
        <h2 className="font-display font-black text-lg mb-3 text-foreground">
          Transaction History
        </h2>
        {txLoading ? (
          <div className="space-y-2" data-ocid="wallet.loading_state">
            {SKEL_KEYS.map((k) => (
              <Skeleton key={k} className="h-14 w-full rounded-2xl" />
            ))}
          </div>
        ) : !transactions || transactions.length === 0 ? (
          <div
            className="flex flex-col items-center py-10 gap-3 rounded-2xl"
            style={{
              background: "oklch(12% 0.03 260)",
              border: "1px solid oklch(20% 0.04 260)",
            }}
            data-ocid="wallet.empty_state"
          >
            <span className="text-4xl">🪙</span>
            <p className="text-muted-foreground text-sm">
              No transactions yet. Start spinning!
            </p>
          </div>
        ) : (
          <ScrollArea className="h-64">
            <div className="space-y-2 pr-2">
              {(transactions as Transaction[]).map((tx, i) => {
                const { label, emoji, color } = txTypeLabel(tx.transactionType);
                const amount = Number(tx.amount);
                const ocidIndex = i + 1;
                const txKey = `${tx.transactionType}-${String(tx.timestamp)}`;
                return (
                  <motion.div
                    key={txKey}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    data-ocid={`wallet.row.${ocidIndex}`}
                    className="flex items-center gap-3 px-4 py-3 rounded-2xl"
                    style={{
                      background: "oklch(12% 0.03 260)",
                      border: "1px solid oklch(20% 0.04 260)",
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg"
                      style={{
                        background: `${color.replace(")", " / 0.12)")}`,
                      }}
                    >
                      {emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {label}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {relativeTime(tx.timestamp)}
                      </p>
                    </div>
                    <div
                      className="font-black font-mono text-sm flex-shrink-0"
                      style={{ color }}
                    >
                      +{amount.toLocaleString()}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </div>

      {/* Referral */}
      <div
        className="rounded-3xl p-5"
        style={{
          background: "oklch(12% 0.03 260)",
          border: "1px solid oklch(65% 0.25 300 / 0.3)",
          boxShadow: "0 0 25px oklch(65% 0.25 300 / 0.1)",
        }}
      >
        <h2
          className="font-display font-black text-base mb-1"
          style={{ color: "oklch(65% 0.25 300)" }}
        >
          ⚡ Referral Code
        </h2>
        <p className="text-xs text-muted-foreground mb-3">
          Share your code and earn bonus coins when friends join!
        </p>
        <div className="flex gap-2">
          <div
            className="flex-1 px-4 py-3 rounded-xl font-mono font-black text-lg tracking-widest"
            style={{
              background: "oklch(8% 0.02 260)",
              border: "1px solid oklch(65% 0.25 300 / 0.4)",
              color: "oklch(65% 0.25 300)",
            }}
            data-ocid="wallet.panel"
          >
            {referralCode || "------"}
          </div>
          <button
            type="button"
            onClick={copyReferral}
            data-ocid="wallet.secondary_button"
            className="neon-btn-purple px-3 py-3 rounded-xl"
          >
            {copied ? (
              <Check className="h-5 w-5" />
            ) : (
              <Copy className="h-5 w-5" />
            )}
          </button>
          <button
            type="button"
            onClick={shareReferral}
            data-ocid="wallet.primary_button"
            className="neon-btn-cyan px-3 py-3 rounded-xl"
          >
            <Share2 className="h-5 w-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

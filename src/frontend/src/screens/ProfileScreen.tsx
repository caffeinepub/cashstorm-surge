import { Skeleton } from "@/components/ui/skeleton";
import { Check, Copy, Flame, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCallerProfile, useStreakStatus } from "../hooks/useQueries";

function InitialsAvatar({ username }: { username: string }) {
  const initials = username
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-black text-background select-none"
      style={{
        background:
          "linear-gradient(135deg, oklch(80% 0.2 195), oklch(65% 0.25 300))",
        boxShadow:
          "0 0 25px oklch(80% 0.2 195 / 0.4), 0 0 50px oklch(65% 0.25 300 / 0.2)",
      }}
    >
      {initials || "?"}
    </div>
  );
}

function StreakCalendar({ streak }: { streak: number }) {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    return {
      date: d,
      active: i >= 7 - streak,
      dateStr: d.toISOString().split("T")[0],
    };
  });

  const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div>
      <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3">
        7-Day Streak
      </p>
      <div className="flex gap-2">
        {days.map(({ date, active, dateStr }) => (
          <div
            key={dateStr}
            className="flex-1 flex flex-col items-center gap-1.5"
          >
            <span className="text-xs text-muted-foreground">
              {DAY_LABELS[date.getDay()]}
            </span>
            <div
              className="w-full aspect-square rounded-xl flex items-center justify-center text-sm"
              style={{
                background: active
                  ? "oklch(85% 0.2 90 / 0.2)"
                  : "oklch(15% 0.03 260)",
                border: active
                  ? "1px solid oklch(85% 0.2 90 / 0.6)"
                  : "1px solid oklch(22% 0.04 260)",
                boxShadow: active ? "0 0 10px oklch(85% 0.2 90 / 0.3)" : "none",
              }}
            >
              {active ? "⚡" : ""}
            </div>
            <span className="text-xs text-muted-foreground">
              {date.getDate()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProfileScreen() {
  const { clear } = useInternetIdentity();
  const { data: profile, isLoading } = useCallerProfile();
  const { data: streakData } = useStreakStatus();
  const [copied, setCopied] = useState(false);

  const streak = streakData
    ? Number(streakData.streak)
    : profile
      ? Number(profile.streak)
      : 0;
  const totalEarned = profile ? Number(profile.totalEarned) : 0;
  const coinBalance = profile ? Number(profile.coinBalance) : 0;

  const copyReferral = () => {
    if (!profile) return;
    navigator.clipboard.writeText(profile.referralCode);
    setCopied(true);
    toast.success("Referral code copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogout = () => {
    clear();
    toast.success("Logged out. Stay stormy! ⚡");
  };

  const STATS = [
    {
      label: "Coin Balance",
      value: coinBalance.toLocaleString(),
      suffix: "⚡",
      color: "oklch(80% 0.2 195)",
    },
    {
      label: "Total Earned",
      value: totalEarned.toLocaleString(),
      suffix: "⚡",
      color: "oklch(65% 0.25 300)",
    },
    {
      label: "Current Streak",
      value: streak.toString(),
      suffix: "🔥",
      color: "oklch(85% 0.2 90)",
    },
    {
      label: "Referral Code",
      value: profile?.referralCode ?? "-",
      suffix: "",
      color: "oklch(75% 0.22 25)",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen px-4 py-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-display font-black">
          <span className="neon-glow-purple text-accent">MY</span>{" "}
          <span className="text-foreground">PROFILE</span>
        </h1>
        <button
          type="button"
          onClick={handleLogout}
          data-ocid="profile.delete_button"
          className="neon-btn-purple px-3 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-4" data-ocid="profile.loading_state">
          <div className="flex items-center gap-4">
            <Skeleton className="w-20 h-20 rounded-2xl" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      ) : profile ? (
        <>
          <div
            className="flex items-center gap-4 p-5 rounded-2xl mb-4"
            style={{
              background: "oklch(12% 0.03 260)",
              border: "1px solid oklch(65% 0.25 300 / 0.3)",
            }}
            data-ocid="profile.card"
          >
            <InitialsAvatar username={profile.username} />
            <div>
              <h2 className="text-2xl font-display font-black text-foreground">
                {profile.username}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <Flame
                  className="h-4 w-4"
                  style={{ color: "oklch(85% 0.2 90)" }}
                />
                <span
                  className="font-bold font-mono"
                  style={{ color: "oklch(85% 0.2 90)" }}
                >
                  {streak} day streak
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            {STATS.map((stat, i) => (
              <div
                key={stat.label}
                className="p-4 rounded-2xl"
                style={{
                  background: "oklch(12% 0.03 260)",
                  border: `1px solid ${stat.color.replace(")", " / 0.25)")}`,
                }}
                data-ocid={`profile.item.${i + 1}`}
              >
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                  {stat.label}
                </p>
                <p
                  className="font-black font-mono text-xl truncate"
                  style={{ color: stat.color }}
                >
                  {stat.value} {stat.suffix}
                </p>
              </div>
            ))}
          </div>

          <div
            className="p-5 rounded-2xl mb-4"
            style={{
              background: "oklch(12% 0.03 260)",
              border: "1px solid oklch(85% 0.2 90 / 0.25)",
            }}
          >
            <StreakCalendar streak={streak} />
          </div>

          <div
            className="p-5 rounded-2xl"
            style={{
              background: "oklch(12% 0.03 260)",
              border: "1px solid oklch(65% 0.25 300 / 0.3)",
              boxShadow: "0 0 20px oklch(65% 0.25 300 / 0.08)",
            }}
          >
            <h3
              className="font-display font-black text-sm uppercase tracking-wider mb-3"
              style={{ color: "oklch(65% 0.25 300)" }}
            >
              🔗 Your Referral Code
            </h3>
            <div className="flex gap-2">
              <div
                className="flex-1 px-4 py-3 rounded-xl font-mono font-black text-base tracking-widest"
                style={{
                  background: "oklch(8% 0.02 260)",
                  border: "1px solid oklch(65% 0.25 300 / 0.4)",
                  color: "oklch(65% 0.25 300)",
                }}
                data-ocid="profile.panel"
              >
                {profile.referralCode}
              </div>
              <button
                type="button"
                onClick={copyReferral}
                data-ocid="profile.secondary_button"
                className="neon-btn-purple px-4 py-3 rounded-xl"
              >
                {copied ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <Copy className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </>
      ) : null}

      <p className="text-muted-foreground text-xs text-center mt-8">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          className="text-primary hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          caffeine.ai
        </a>
      </p>
    </motion.div>
  );
}

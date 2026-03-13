import { Skeleton } from "@/components/ui/skeleton";
import { Flame, Target } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import ChallengeModal from "../components/ChallengeModal";
import SpinWheel from "../components/SpinWheel";
import { useCallerProfile, useStreakStatus } from "../hooks/useQueries";

export default function HomeScreen() {
  const { data: profile, isLoading: profileLoading } = useCallerProfile();
  const { data: streakData } = useStreakStatus();
  const [activeChallengeId, setActiveChallengeId] = useState<number | null>(
    null,
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [spinsToday, setSpinsToday] = useState(0);

  const streak = streakData
    ? Number(streakData.streak)
    : profile
      ? Number(profile.streak)
      : 0;
  const coinBalance = profile ? Number(profile.coinBalance) : 0;
  const dailyGoal = 500;
  const todayEarned = Math.min(coinBalance % 10000, dailyGoal);
  const goalProgress = Math.min((todayEarned / dailyGoal) * 100, 100);

  const handleSpinComplete = (segmentIndex: number) => {
    const baseId = (segmentIndex % 4) * 5 + 1 + Math.floor(Math.random() * 5);
    const challengeId = Math.max(1, Math.min(20, baseId));
    setActiveChallengeId(challengeId);
    setModalOpen(true);
    setSpinsToday((s) => s + 1);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen relative overflow-hidden"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 30%, oklch(80% 0.2 195 / 0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 70%, oklch(65% 0.25 300 / 0.06) 0%, transparent 50%)",
        }}
      />

      <div className="relative z-10 px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-xl"
            style={{
              background: "oklch(12% 0.03 260)",
              border: "1px solid oklch(85% 0.2 90 / 0.3)",
              boxShadow: "0 0 15px oklch(85% 0.2 90 / 0.15)",
            }}
          >
            <Flame className="h-5 w-5" style={{ color: "oklch(85% 0.2 90)" }} />
            <span
              className="font-black text-lg font-mono"
              style={{ color: "oklch(85% 0.2 90)" }}
            >
              {streak}
            </span>
            <span className="text-xs text-muted-foreground">day streak</span>
          </div>

          <div
            className="flex items-center gap-2 px-4 py-2 rounded-xl"
            style={{
              background: "oklch(12% 0.03 260)",
              border: "1px solid oklch(80% 0.2 195 / 0.3)",
              boxShadow: "0 0 15px oklch(80% 0.2 195 / 0.15)",
            }}
          >
            {profileLoading ? (
              <Skeleton className="h-5 w-20" />
            ) : (
              <>
                <span className="text-lg">⚡</span>
                <span className="font-black text-lg font-mono text-primary">
                  {coinBalance.toLocaleString()}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-black tracking-tight">
            <span className="neon-glow-cyan text-primary">SPIN</span>
            {" & "}
            <span className="neon-glow-yellow text-secondary">EARN</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Spin the wheel, complete the challenge
          </p>
        </div>

        {/* Spin Wheel */}
        <div className="flex justify-center mb-8">
          <SpinWheel onSpinComplete={handleSpinComplete} disabled={modalOpen} />
        </div>

        {/* Daily goal */}
        <div
          className="rounded-2xl p-4"
          style={{
            background: "oklch(12% 0.03 260)",
            border: "1px solid oklch(80% 0.2 195 / 0.2)",
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">
                Daily Goal
              </span>
            </div>
            <span className="text-sm font-mono text-muted-foreground">
              {todayEarned.toLocaleString()} / {dailyGoal.toLocaleString()}
            </span>
          </div>
          <div
            className="h-2.5 rounded-full overflow-hidden"
            style={{ background: "oklch(18% 0.04 260)" }}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${goalProgress}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{
                background:
                  "linear-gradient(90deg, oklch(80% 0.2 195), oklch(65% 0.25 300))",
                boxShadow: "0 0 10px oklch(80% 0.2 195 / 0.6)",
              }}
            />
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-xs text-muted-foreground">
              {spinsToday} spins today
            </span>
            <span className="text-xs text-muted-foreground">
              {Math.round(goalProgress)}%
            </span>
          </div>
        </div>

        {/* Challenge types legend */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          {[
            { type: "Trivia", emoji: "🧠", color: "oklch(80% 0.2 195)" },
            { type: "Dare", emoji: "🔥", color: "oklch(85% 0.2 90)" },
            { type: "Creative", emoji: "🎨", color: "oklch(65% 0.25 300)" },
            { type: "Predict", emoji: "🔮", color: "oklch(75% 0.22 25)" },
          ].map((c) => (
            <div
              key={c.type}
              className="flex flex-col items-center gap-1 py-2 px-1 rounded-xl"
              style={{
                background: `${c.color.replace(")", " / 0.08)")}`,
                border: `1px solid ${c.color.replace(")", " / 0.2)")}`,
              }}
            >
              <span className="text-lg">{c.emoji}</span>
              <span
                className="font-bold tracking-tight"
                style={{ color: c.color, fontSize: "10px" }}
              >
                {c.type.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>

      <ChallengeModal
        challengeId={activeChallengeId}
        streak={streak}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCompleted={() => setModalOpen(false)}
      />
    </motion.div>
  );
}

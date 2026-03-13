import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useChallenge, useCompleteChallenge } from "../hooks/useQueries";

const TYPE_STYLES: Record<
  string,
  { color: string; bg: string; emoji: string; glow: string }
> = {
  Trivia: {
    color: "oklch(80% 0.2 195)",
    bg: "oklch(80% 0.2 195 / 0.12)",
    emoji: "🧠",
    glow: "0 0 20px oklch(80% 0.2 195 / 0.5)",
  },
  Dare: {
    color: "oklch(85% 0.2 90)",
    bg: "oklch(85% 0.2 90 / 0.12)",
    emoji: "🔥",
    glow: "0 0 20px oklch(85% 0.2 90 / 0.5)",
  },
  Creative: {
    color: "oklch(65% 0.25 300)",
    bg: "oklch(65% 0.25 300 / 0.12)",
    emoji: "🎨",
    glow: "0 0 20px oklch(65% 0.25 300 / 0.5)",
  },
  Prediction: {
    color: "oklch(75% 0.22 25)",
    bg: "oklch(75% 0.22 25 / 0.12)",
    emoji: "🔮",
    glow: "0 0 20px oklch(75% 0.22 25 / 0.5)",
  },
};

const DEFAULT_STYLE = {
  color: "oklch(80% 0.2 195)",
  bg: "oklch(80% 0.2 195 / 0.12)",
  emoji: "⚡",
  glow: "0 0 20px oklch(80% 0.2 195 / 0.5)",
};

interface CoinParticle {
  id: number;
  tx: string;
  ty: string;
}

interface ChallengeModalProps {
  challengeId: number | null;
  streak: number;
  open: boolean;
  onClose: () => void;
  onCompleted: () => void;
}

export default function ChallengeModal({
  challengeId,
  streak,
  open,
  onClose,
  onCompleted,
}: ChallengeModalProps) {
  const { data: challenge, isLoading } = useChallenge(challengeId);
  const { mutate: complete, isPending } = useCompleteChallenge();
  const [particles, setParticles] = useState<CoinParticle[]>([]);
  const [floatingScore, setFloatingScore] = useState<string | null>(null);

  const streakMultiplier = Math.max(1, 1 + Math.floor(streak / 5) * 0.5);
  const displayReward = challenge
    ? Math.round(Number(challenge.baseReward) * streakMultiplier)
    : 0;

  const triggerBurst = (amount: number) => {
    const newParticles: CoinParticle[] = Array.from({ length: 12 }, (_, i) => ({
      id: Date.now() + i,
      tx: `${(Math.random() - 0.5) * 160}px`,
      ty: `${-40 - Math.random() * 100}px`,
    }));
    setParticles(newParticles);
    setFloatingScore(`+${amount.toLocaleString()} ⚡`);
    setTimeout(() => {
      setParticles([]);
      setFloatingScore(null);
    }, 1200);
  };

  const handleComplete = () => {
    if (!challenge) return;
    complete(challenge.id, {
      onSuccess: () => {
        triggerBurst(displayReward);
        toast.success(`⚡ +${displayReward.toLocaleString()} coins earned!`);
        setTimeout(() => {
          onCompleted();
          onClose();
        }, 1300);
      },
      onError: () => {
        toast.error("Challenge failed. Try again!");
      },
    });
  };

  const style = challenge
    ? (TYPE_STYLES[challenge.challengeType] ?? DEFAULT_STYLE)
    : DEFAULT_STYLE;

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        side="bottom"
        className="rounded-t-3xl border-t-0 p-0 overflow-hidden"
        style={{
          background: "oklch(10% 0.025 260)",
          borderTop: `2px solid ${style.color}`,
        }}
      >
        <div className="p-6 pb-10 relative">
          {/* Coin burst particles */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <AnimatePresence>
              {particles.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ x: "-50%", y: "-50%", scale: 0, opacity: 1 }}
                  animate={{
                    x: `calc(-50% + ${p.tx})`,
                    y: `calc(-50% + ${p.ty})`,
                    scale: 0.8,
                    opacity: 0,
                  }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className="absolute top-1/2 left-1/2 text-2xl"
                  style={{ left: "50%", top: "40%" }}
                >
                  🪙
                </motion.div>
              ))}
            </AnimatePresence>

            <AnimatePresence>
              {floatingScore && (
                <motion.div
                  initial={{ y: 0, opacity: 1, scale: 1 }}
                  animate={{ y: -80, opacity: 0, scale: 1.5 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.0 }}
                  className="absolute top-1/3 left-1/2 -translate-x-1/2 font-black text-2xl font-mono"
                  style={{
                    color: style.color,
                    textShadow: `0 0 20px ${style.color}`,
                  }}
                >
                  {floatingScore}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Drag handle */}
          <div className="flex justify-center mb-6">
            <div
              className="w-12 h-1.5 rounded-full"
              style={{ background: "oklch(30% 0.05 260)" }}
            />
          </div>

          {isLoading ? (
            <div className="space-y-4" data-ocid="challenge.loading_state">
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : challenge ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center justify-between mb-5">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-black uppercase tracking-wider"
                  style={{
                    background: style.bg,
                    color: style.color,
                    border: `1px solid ${style.color}`,
                    boxShadow: style.glow,
                  }}
                  data-ocid="challenge.card"
                >
                  {style.emoji} {challenge.challengeType}
                </span>
                <div className="text-right">
                  <div
                    className="text-2xl font-black font-mono"
                    style={{ color: style.color }}
                  >
                    {displayReward.toLocaleString()} ⚡
                  </div>
                  {streakMultiplier > 1 && (
                    <div className="text-xs text-muted-foreground">
                      🔥 {streakMultiplier}x streak bonus
                    </div>
                  )}
                </div>
              </div>

              <div
                className="rounded-2xl p-5 mb-6"
                style={{
                  background: "oklch(14% 0.035 260)",
                  border: `1px solid ${style.color}33`,
                }}
              >
                <p className="text-foreground text-lg leading-relaxed font-medium">
                  {challenge.prompt}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isPending}
                  data-ocid="challenge.cancel_button"
                  className="flex-1 py-3.5 rounded-xl font-bold text-muted-foreground border border-border hover:border-primary/50 transition-colors"
                  style={{ background: "oklch(14% 0.035 260)" }}
                >
                  Skip
                </button>
                <button
                  type="button"
                  onClick={handleComplete}
                  disabled={isPending}
                  data-ocid="challenge.confirm_button"
                  className="flex-[2] py-3.5 rounded-xl font-black text-lg uppercase tracking-wider transition-all"
                  style={{
                    background: style.bg,
                    color: style.color,
                    border: `2px solid ${style.color}`,
                    boxShadow: isPending ? "none" : style.glow,
                  }}
                >
                  {isPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" /> Completing...
                    </span>
                  ) : (
                    "✓ COMPLETE"
                  )}
                </button>
              </div>
            </motion.div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}

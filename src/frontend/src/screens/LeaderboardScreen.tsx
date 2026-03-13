import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Crown, Flame, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import { useCallerProfile, useLeaderboard } from "../hooks/useQueries";

const RANK_STYLES = [
  {
    bg: "oklch(80% 0.18 65 / 0.15)",
    border: "oklch(80% 0.18 65 / 0.6)",
    color: "oklch(80% 0.18 65)",
    glow: "0 0 20px oklch(80% 0.18 65 / 0.4)",
    label: "🥇",
  },
  {
    bg: "oklch(70% 0.05 260 / 0.15)",
    border: "oklch(75% 0.05 260 / 0.5)",
    color: "oklch(75% 0.05 260)",
    glow: "0 0 15px oklch(75% 0.05 260 / 0.3)",
    label: "🥈",
  },
  {
    bg: "oklch(65% 0.12 45 / 0.15)",
    border: "oklch(65% 0.12 45 / 0.5)",
    color: "oklch(65% 0.12 45)",
    glow: "0 0 15px oklch(65% 0.12 45 / 0.3)",
    label: "🥉",
  },
];

const SKEL_KEYS = [
  "sk-1",
  "sk-2",
  "sk-3",
  "sk-4",
  "sk-5",
  "sk-6",
  "sk-7",
  "sk-8",
];

export default function LeaderboardScreen() {
  const { data: entries, isLoading, refetch, isFetching } = useLeaderboard();
  const { data: profile } = useCallerProfile();
  const myUsername = profile?.username ?? "";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen px-4 py-6"
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-black">
            <span className="neon-glow-yellow text-secondary">STORM</span>{" "}
            <span className="text-foreground">MASTERS</span>
          </h1>
          <p className="text-muted-foreground text-sm">Global coin rankings</p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          data-ocid="leaderboard.secondary_button"
          className="neon-btn-cyan p-2.5 rounded-xl"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3" data-ocid="leaderboard.loading_state">
          {SKEL_KEYS.map((k) => (
            <Skeleton key={k} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
      ) : !entries || entries.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 gap-4"
          data-ocid="leaderboard.empty_state"
        >
          <Crown className="h-16 w-16 text-muted-foreground" />
          <p className="text-muted-foreground text-center">
            No stormers yet. Be the first!
          </p>
        </div>
      ) : (
        <>
          {entries.length >= 3 && (
            <div className="flex items-end justify-center gap-3 mb-8">
              {entries[1] && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="flex-1 flex flex-col items-center"
                  data-ocid="leaderboard.item.2"
                >
                  <div
                    className="w-full rounded-2xl rounded-b-none p-4 flex flex-col items-center gap-1"
                    style={{
                      background: RANK_STYLES[1].bg,
                      border: `1px solid ${RANK_STYLES[1].border}`,
                      boxShadow: RANK_STYLES[1].glow,
                      minHeight: "90px",
                    }}
                  >
                    <span className="text-2xl">🥈</span>
                    <span
                      className="font-black text-sm truncate max-w-full"
                      style={{ color: RANK_STYLES[1].color }}
                    >
                      {entries[1].username}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {Number(entries[1].coinBalance).toLocaleString()} ⚡
                    </span>
                  </div>
                </motion.div>
              )}
              {entries[0] && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0 }}
                  className="flex-1 flex flex-col items-center"
                  data-ocid="leaderboard.item.1"
                >
                  <div
                    className="w-full rounded-2xl rounded-b-none p-4 flex flex-col items-center gap-1"
                    style={{
                      background: RANK_STYLES[0].bg,
                      border: `1px solid ${RANK_STYLES[0].border}`,
                      boxShadow: RANK_STYLES[0].glow,
                      minHeight: "120px",
                    }}
                  >
                    <span className="text-3xl">🥇</span>
                    <span
                      className="font-black text-sm truncate max-w-full"
                      style={{ color: RANK_STYLES[0].color }}
                    >
                      {entries[0].username}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {Number(entries[0].coinBalance).toLocaleString()} ⚡
                    </span>
                  </div>
                </motion.div>
              )}
              {entries[2] && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="flex-1 flex flex-col items-center"
                  data-ocid="leaderboard.item.3"
                >
                  <div
                    className="w-full rounded-2xl rounded-b-none p-4 flex flex-col items-center gap-1"
                    style={{
                      background: RANK_STYLES[2].bg,
                      border: `1px solid ${RANK_STYLES[2].border}`,
                      boxShadow: RANK_STYLES[2].glow,
                      minHeight: "75px",
                    }}
                  >
                    <span className="text-xl">🥉</span>
                    <span
                      className="font-black text-sm truncate max-w-full"
                      style={{ color: RANK_STYLES[2].color }}
                    >
                      {entries[2].username}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {Number(entries[2].coinBalance).toLocaleString()} ⚡
                    </span>
                  </div>
                </motion.div>
              )}
            </div>
          )}

          <ScrollArea className="h-[calc(100vh-420px)] min-h-[200px]">
            <div className="space-y-2 pr-2">
              {entries.map((entry, i) => {
                const isMe = entry.username === myUsername;
                const rank = Number(entry.rank);
                const ocidIndex = i + 1;
                return (
                  <motion.div
                    key={entry.username}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    data-ocid={`leaderboard.row.${ocidIndex}`}
                    className="flex items-center gap-3 px-4 py-3 rounded-2xl"
                    style={{
                      background: isMe
                        ? "oklch(80% 0.2 195 / 0.1)"
                        : "oklch(12% 0.03 260)",
                      border: isMe
                        ? "1px solid oklch(80% 0.2 195 / 0.5)"
                        : "1px solid oklch(20% 0.04 260)",
                      boxShadow: isMe
                        ? "0 0 15px oklch(80% 0.2 195 / 0.2)"
                        : "none",
                    }}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm font-mono flex-shrink-0"
                      style={{
                        background:
                          rank <= 3
                            ? RANK_STYLES[rank - 1].bg
                            : "oklch(18% 0.04 260)",
                        color:
                          rank <= 3
                            ? RANK_STYLES[rank - 1].color
                            : "oklch(55% 0.06 260)",
                      }}
                    >
                      {rank <= 3 ? RANK_STYLES[rank - 1].label : `#${rank}`}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-bold truncate ${isMe ? "text-primary" : "text-foreground"}`}
                        >
                          {entry.username}
                        </span>
                        {isMe && (
                          <span className="text-xs text-primary font-medium">
                            (you)
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Flame
                        className="h-3 w-3"
                        style={{ color: "oklch(85% 0.2 90)" }}
                      />
                      <span className="text-xs font-mono text-muted-foreground">
                        {Number(entry.streak)}
                      </span>
                    </div>
                    <div
                      className="font-mono font-black text-sm flex-shrink-0"
                      style={{ color: "oklch(80% 0.2 195)" }}
                    >
                      {Number(entry.coinBalance).toLocaleString()}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </ScrollArea>
        </>
      )}
    </motion.div>
  );
}

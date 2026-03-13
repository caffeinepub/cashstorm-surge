import { Toaster } from "@/components/ui/sonner";
import { Loader2, Trophy, User, Wallet, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import Registration from "./components/Registration";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useCallerProfile } from "./hooks/useQueries";
import HomeScreen from "./screens/HomeScreen";
import LeaderboardScreen from "./screens/LeaderboardScreen";
import ProfileScreen from "./screens/ProfileScreen";
import WalletScreen from "./screens/WalletScreen";

type Tab = "home" | "leaderboard" | "wallet" | "profile";

function SplashScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-6">
      <div className="relative">
        <div className="text-7xl font-display font-black leading-none">
          <div className="neon-glow-cyan text-primary">CASH</div>
          <div className="neon-glow-yellow text-secondary">STORM</div>
          <div className="neon-glow-purple text-accent">SURGE</div>
        </div>
        <span className="absolute -top-4 -right-6 text-4xl animate-bounce">
          ⚡
        </span>
      </div>
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span className="text-sm tracking-widest uppercase font-mono">
          Loading Storm...
        </span>
      </div>
    </div>
  );
}

function LoginScreen() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 20% 20%, oklch(65% 0.25 300 / 0.4) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, oklch(80% 0.2 195 / 0.4) 0%, transparent 50%), radial-gradient(ellipse at 50% 50%, oklch(85% 0.2 90 / 0.15) 0%, transparent 70%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative mb-10 text-center"
      >
        <div className="text-8xl font-display font-black leading-none select-none">
          <div className="neon-glow-cyan text-primary tracking-tight">CASH</div>
          <div className="neon-glow-yellow text-secondary tracking-tight">
            STORM
          </div>
          <div className="neon-glow-purple text-accent tracking-tight">
            SURGE
          </div>
        </div>
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-5xl animate-bounce">
          ⚡
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="text-muted-foreground text-center mb-10 text-base max-w-xs leading-relaxed"
      >
        Complete micro-challenges. Earn coins. Dominate the leaderboard.
      </motion.p>

      <motion.button
        type="button"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        onClick={login}
        disabled={isLoggingIn}
        data-ocid="login.primary_button"
        className="neon-btn-cyan px-10 py-4 text-xl font-black rounded-xl tracking-wider uppercase animate-pulse-glow"
      >
        {isLoggingIn ? (
          <span className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" /> Connecting...
          </span>
        ) : (
          "⚡ ENTER THE STORM"
        )}
      </motion.button>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="mt-6 flex gap-8 text-center"
      >
        {[
          { icon: "🎯", label: "Challenges" },
          { icon: "🏆", label: "Leaderboard" },
          { icon: "💰", label: "Earn Coins" },
        ].map((f) => (
          <div key={f.label} className="flex flex-col items-center gap-1">
            <span className="text-2xl">{f.icon}</span>
            <span className="text-xs text-muted-foreground font-medium">
              {f.label}
            </span>
          </div>
        ))}
      </motion.div>

      <p className="absolute bottom-6 text-muted-foreground text-xs text-center">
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
    </div>
  );
}

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "home", label: "Storm", icon: <Zap className="h-5 w-5" /> },
  {
    id: "leaderboard",
    label: "Rankings",
    icon: <Trophy className="h-5 w-5" />,
  },
  { id: "wallet", label: "Wallet", icon: <Wallet className="h-5 w-5" /> },
  { id: "profile", label: "Profile", icon: <User className="h-5 w-5" /> },
];

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { isFetching: actorFetching } = useActor();
  const { data: profile, isLoading: profileLoading } = useCallerProfile();
  const [activeTab, setActiveTab] = useState<Tab>("home");

  const showSplash =
    isInitializing || (!!identity && (actorFetching || profileLoading));

  if (showSplash) return <SplashScreen />;
  if (!identity) return <LoginScreen />;
  if (!profile) return <Registration />;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Toaster
        toastOptions={{
          style: {
            background: "oklch(12% 0.03 260)",
            border: "1px solid oklch(80% 0.2 195 / 0.4)",
            color: "oklch(95% 0.01 260)",
          },
        }}
      />
      <main className="flex-1 overflow-y-auto pb-20">
        <AnimatePresence mode="wait">
          {activeTab === "home" && <HomeScreen key="home" />}
          {activeTab === "leaderboard" && (
            <LeaderboardScreen key="leaderboard" />
          )}
          {activeTab === "wallet" && <WalletScreen key="wallet" />}
          {activeTab === "profile" && <ProfileScreen key="profile" />}
        </AnimatePresence>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border">
        <div className="flex max-w-lg mx-auto relative">
          {TABS.map(({ id, label, icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              data-ocid={`nav.${id}.tab`}
              className={`flex-1 flex flex-col items-center py-3 gap-1 transition-all duration-200 ${
                activeTab === id
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div
                className={`transition-all duration-200 ${
                  activeTab === id
                    ? "drop-shadow-[0_0_8px_oklch(80%_0.2_195)]"
                    : ""
                }`}
              >
                {icon}
              </div>
              <span className="text-xs font-semibold tracking-wide">
                {label}
              </span>
              {activeTab === id && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute bottom-0 h-0.5 w-12 bg-primary rounded-full"
                  style={{ boxShadow: "0 0 8px oklch(80% 0.2 195 / 0.8)" }}
                />
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

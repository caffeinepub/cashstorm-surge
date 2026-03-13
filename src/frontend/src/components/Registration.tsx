import { Loader2, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useRegister } from "../hooks/useQueries";

export default function Registration() {
  const [username, setUsername] = useState("");
  const [referral, setReferral] = useState("");
  const { mutate: register, isPending } = useRegister();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed || trimmed.length < 3) {
      toast.error("Username must be at least 3 characters");
      return;
    }
    if (trimmed.length > 20) {
      toast.error("Username must be 20 characters or less");
      return;
    }
    register(
      { username: trimmed, referral: referral.trim() || null },
      {
        onSuccess: () => {
          toast.success("Welcome to the Storm! ⚡");
        },
        onError: () => {
          toast.error("Registration failed. Try a different username.");
        },
      },
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 30% 40%, oklch(65% 0.25 300 / 0.15) 0%, transparent 60%), radial-gradient(ellipse at 70% 60%, oklch(80% 0.2 195 / 0.15) 0%, transparent 60%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-4 neon-box-cyan"
            style={{ background: "oklch(80% 0.2 195 / 0.12)" }}
          >
            <Zap className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-3xl font-display font-black text-foreground neon-glow-cyan text-primary">
            JOIN THE STORM
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Pick your callsign, Stormer.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="reg-username"
              className="text-sm font-semibold text-foreground tracking-wide uppercase"
            >
              Callsign (Username)
            </label>
            <input
              id="reg-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. StormMaster99"
              maxLength={20}
              data-ocid="registration.input"
              className="w-full px-4 py-3 rounded-xl bg-muted text-foreground border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all placeholder:text-muted-foreground font-mono"
              style={{ background: "oklch(12% 0.03 260)" }}
            />
            <p className="text-xs text-muted-foreground">
              {username.length}/20 characters
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="reg-referral"
              className="text-sm font-semibold text-foreground tracking-wide uppercase"
            >
              Referral Code{" "}
              <span className="text-muted-foreground normal-case font-normal">
                (optional)
              </span>
            </label>
            <input
              id="reg-referral"
              type="text"
              value={referral}
              onChange={(e) => setReferral(e.target.value)}
              placeholder="Enter friend's code"
              data-ocid="registration.referral.input"
              className="w-full px-4 py-3 rounded-xl bg-muted text-foreground border border-border focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 transition-all placeholder:text-muted-foreground font-mono"
              style={{ background: "oklch(12% 0.03 260)" }}
            />
          </div>

          <button
            type="submit"
            disabled={isPending || !username.trim()}
            data-ocid="registration.submit_button"
            className="w-full neon-btn-yellow py-4 text-lg font-black rounded-xl tracking-widest uppercase mt-2"
          >
            {isPending ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" /> Creating account...
              </span>
            ) : (
              "⚡ ENTER THE STORM"
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

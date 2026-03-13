import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useCallerProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["callerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLeaderboard() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLeaderboardEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTransactions() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["transactions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCallerTransactions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useStreakStatus() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["streakStatus"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getDailyStreakStatus();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useChallenge(challengeId: number | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["challenge", challengeId],
    queryFn: async () => {
      if (!actor || challengeId === null) return null;
      return actor.getChallenge(BigInt(challengeId));
    },
    enabled: !!actor && !isFetching && challengeId !== null,
    staleTime: 60_000,
  });
}

export function useCompleteChallenge() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (challengeId: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.completeChallenge(challengeId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["callerProfile"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["streakStatus"] });
      qc.invalidateQueries({ queryKey: ["leaderboard"] });
    },
  });
}

export function useRegister() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      username,
      referral,
    }: {
      username: string;
      referral: string | null;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.register(username, referral);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["callerProfile"] });
      qc.invalidateQueries({ queryKey: ["streakStatus"] });
    },
  });
}

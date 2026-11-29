import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { getMyMatches } from "@/features/matches/services/matches.service";

export const myMatchesKeys = {
  detail: (userId: string) => ["matches", "mine", userId] as const,
};

export function useMyMatches(userId?: string) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language;
  return useQuery({
    queryKey: [...myMatchesKeys.detail(userId ?? "anonymous"), language],
    queryFn: () => getMyMatches(userId!, language),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
}

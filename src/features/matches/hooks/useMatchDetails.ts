import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { getMatchDetails } from "@/features/matches/services/matches.service";

export const matchDetailsKeys = {
  detail: (matchId: string) => ["matches", "detail", matchId] as const,
};

export function useMatchDetails(matchId: string) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language;
  return useQuery({
    queryKey: [...matchDetailsKeys.detail(matchId), language],
    queryFn: () => getMatchDetails(matchId, language),
    enabled: Boolean(matchId),
    staleTime: 60_000,
  });
}

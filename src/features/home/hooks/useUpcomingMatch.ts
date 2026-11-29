import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { getUpcomingMatch } from "@/features/home/services/home.service";

export const upcomingMatchKeys = {
  detail: (userId: string) => ["home", "upcoming-match", userId] as const,
};

export function useUpcomingMatch(userId?: string) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language;
  return useQuery({
    queryKey: [...upcomingMatchKeys.detail(userId ?? "anonymous"), language],
    queryFn: () => getUpcomingMatch(userId!, language),
    enabled: Boolean(userId),
    staleTime: 60_000,
  });
}

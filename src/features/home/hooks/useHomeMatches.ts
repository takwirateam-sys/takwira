import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { getHomeMatches } from "@/features/home/services/home.service";

export const homeMatchesKeys = {
  all: ["home", "matches"] as const,
  list: (userId?: string) =>
    [...homeMatchesKeys.all, userId ?? "anonymous"] as const,
};

export function useHomeMatches(userId?: string) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language;
  return useQuery({
    queryKey: [...homeMatchesKeys.list(userId), language],
    queryFn: () => getHomeMatches(userId, language),
    staleTime: 15_000,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
}

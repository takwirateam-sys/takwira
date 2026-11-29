import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { getAvailableMatches } from "@/features/matches/services/matches.service";

export const matchesKeys = {
  all: ["matches"] as const,
  available: () => [...matchesKeys.all, "available"] as const,
};

export function useMatches() {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language;
  return useQuery({
    queryKey: [...matchesKeys.available(), language],
    queryFn: () => getAvailableMatches(language),
    staleTime: 60_000,
  });
}

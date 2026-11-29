import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { getOrganizerMatchDetails } from "@/features/organizer/services/organizer-match-details.service";

export const organizerMatchDetailsKeys = {
  all: ["organizer", "match-details"] as const,

  detail: (matchId: string, organizerId: string) =>
    [...organizerMatchDetailsKeys.all, matchId, organizerId] as const,
};

export function useOrganizerMatchDetails(
  matchId?: string,
  organizerId?: string,
) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language;
  return useQuery({
    queryKey: [
      ...organizerMatchDetailsKeys.detail(matchId ?? "", organizerId ?? ""),
      language,
    ],
    queryFn: () => getOrganizerMatchDetails(matchId!, organizerId!, language),
    enabled: Boolean(matchId && organizerId),
    staleTime: 30_000,
  });
}

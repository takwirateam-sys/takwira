import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { getAssignedMatches } from "@/features/organizer/services/organizer.service";

export const organizerKeys = {
  all: ["organizer"] as const,
  assignedMatches: (organizerId: string) =>
    [...organizerKeys.all, "matches", organizerId] as const,
};

export function useAssignedMatches(organizerId?: string) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language;
  return useQuery({
    queryKey: [...organizerKeys.assignedMatches(organizerId ?? ""), language],
    queryFn: () => getAssignedMatches(organizerId!, language),
    enabled: Boolean(organizerId),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

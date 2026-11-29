import { useQuery } from "@tanstack/react-query";

import { getAssignedMatches } from "@/features/organizer/services/organizer.service";

export const organizerKeys = {
  all: ["organizer"] as const,
  assignedMatches: (organizerId: string) =>
    [...organizerKeys.all, "matches", organizerId] as const,
};

export function useAssignedMatches(organizerId?: string) {
  return useQuery({
    queryKey: organizerKeys.assignedMatches(organizerId ?? ""),
    queryFn: () => getAssignedMatches(organizerId!),
    enabled: Boolean(organizerId),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

import type { Match } from "../types/match.types";

export type GeoFilter = {
  governorateId: string | null;
  delegationId: string | null;
};

export const ALL_TUNISIA: GeoFilter = {
  governorateId: null,
  delegationId: null,
};

export function filterMatchesByLocation<T extends Pick<Match, "governorateId" | "delegationId">>(
  matches: T[],
  filter: GeoFilter,
): T[] {
  if (!filter.governorateId) return matches;

  return matches.filter(
    (match) =>
      match.governorateId === filter.governorateId &&
      (!filter.delegationId || match.delegationId === filter.delegationId),
  );
}

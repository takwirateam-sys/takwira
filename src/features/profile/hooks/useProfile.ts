import { getMyProfile } from "@/features/profile/services/profileService";
import { useQuery } from "@tanstack/react-query";

export const profileKeys = {
  all: ["profile"] as const,
  detail: (userId: string) => [...profileKeys.all, userId] as const,
};

export function useProfile(userId?: string) {
  return useQuery({
    queryKey: profileKeys.detail(userId ?? "anonymous"),
    queryFn: () => getMyProfile(userId),
    enabled: Boolean(userId),
    staleTime: 60 * 1000,
  });
}

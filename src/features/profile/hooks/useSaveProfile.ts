import { useMutation, useQueryClient } from "@tanstack/react-query";

import { profileKeys } from "@/features/profile/hooks/useProfile";

import { saveMyProfile } from "@/features/profile/services/profileService";

import type {
    PlayerPosition,
    PlayerSkillLevel,
} from "@/features/profile/player-profile.types";

interface SaveProfileInput {
  userId: string;
  fullName: string;
  position: PlayerPosition;
  skillLevel: PlayerSkillLevel;
  photoUri: string | null;
}

export function useSaveProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SaveProfileInput) => saveMyProfile(input),

    onSuccess: (savedProfile) => {
      queryClient.setQueryData(
        profileKeys.detail(savedProfile.id),
        savedProfile,
      );
    },
  });
}

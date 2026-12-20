import type {
  PlayerPosition,
  PlayerSkillLevel,
} from "@/features/profile/player-profile.types";
import { supabase } from "@/libs/supabase";

export type UserRole = "player" | "organizer" | "coach" | "admin";

export interface UserProfile {
  id: string;
  full_name: string;
  avatar_path: string | null;
  position: PlayerPosition;
  skill_level: PlayerSkillLevel;
  roles: UserRole[];
  is_admin: boolean;
  is_player: boolean;
  is_coach: boolean;
  is_organizer: boolean;
  total_goals: number;
  preferred_language: "fr" | "ar-TN" | null;
}

interface SaveProfileInput {
  userId: string;
  fullName: string;
  position: PlayerPosition;
  skillLevel: PlayerSkillLevel;
  photoUri: string | null;
}

const AVATAR_BUCKET = "avatars";

const mapDataToUserProfile = (data: any): UserProfile => {
  const roles: UserRole[] = [];

  if (data.is_player) roles.push("player");
  if (data.is_organizer) roles.push("organizer");
  if (data.is_coach) roles.push("coach");
  if (data.is_admin) roles.push("admin");

  return {
    id: data.id,
    full_name: data.full_name,
    avatar_path: data.avatar_path,
    position: data.position,
    skill_level: data.skill_level,
    roles,
    is_admin: data.is_admin,
    is_player: data.is_player,
    is_coach: data.is_coach,
    is_organizer: data.is_organizer,
    total_goals: data.total_goals ?? 0,
    preferred_language:
      data.preferred_language === "ar-TN" || data.preferred_language === "fr"
        ? data.preferred_language
        : null,
  };
};

export async function getMyProfile(
  userId?: string,
): Promise<UserProfile | null> {
  if (!userId) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, full_name, avatar_path, position, skill_level, is_player, is_coach, is_organizer, is_admin, total_goals, preferred_language",
    )
    .eq("id", userId)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data ? mapDataToUserProfile(data) : null;
}

export function isProfileComplete(
  profile: UserProfile | null,
): profile is UserProfile {
  return Boolean(
    profile &&
    profile.full_name?.trim() &&
    profile.position &&
    profile.skill_level &&
    profile.roles.length > 0,
  );
}

async function uploadAvatar(userId: string, uri: string): Promise<string> {
  const extension = uri.split(".").pop()?.split("?")[0] || "jpg";
  const safeExtension = extension.toLowerCase();

  const contentType =
    safeExtension === "png"
      ? "image/png"
      : safeExtension === "webp"
        ? "image/webp"
        : "image/jpeg";

  const response = await fetch(uri);

  if (!response.ok) {
    throw new Error("Unable to read selected profile image");
  }

  const file = await response.arrayBuffer();
  const path = `${userId}/avatar`;

  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, file, {
      contentType,
      upsert: true,
    });

  if (error) throw error;

  return path;
}

export function getAvatarUrl(avatarPath: string | null): string | null {
  if (!avatarPath) return null;

  const { data } = supabase.storage
    .from(AVATAR_BUCKET)
    .getPublicUrl(avatarPath);

  return `${data.publicUrl}?v=${Date.now()}`;
}

export async function saveMyProfile({
  userId,
  fullName,
  position,
  skillLevel,
  photoUri,
}: SaveProfileInput): Promise<UserProfile> {
  const existingProfile = await getMyProfile(userId);

  let avatarPath = existingProfile?.avatar_path ?? null;

  if (photoUri && !photoUri.startsWith("http")) {
    avatarPath = await uploadAvatar(userId, photoUri);
  }

  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: userId,
        full_name: fullName.trim(),
        position,
        skill_level: skillLevel,
        avatar_path: avatarPath,
      },
      { onConflict: "id" },
    )
    .select(
      "id, full_name, avatar_path, position, skill_level, is_player, is_coach, is_organizer, is_admin, preferred_language",
    )
    .single();

  if (error) throw error;

  return mapDataToUserProfile(data);
}

export async function getMyPlayedMatchesCount(
  userId?: string,
): Promise<number> {
  if (!userId) return 0;

  const { data, error } = await supabase.rpc("get_my_played_matches_count");

  if (error) throw new Error(error.message);

  return data ?? 0;
}

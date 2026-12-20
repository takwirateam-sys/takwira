import { supabase } from "@/libs/supabase";

export async function getPushNotificationsEnabled(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("notification_preferences")
    .select("push_enabled")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  // Existing accounts without a preference row keep the database default: enabled.
  return data?.push_enabled ?? true;
}

export async function setPushNotificationsEnabled(
  userId: string,
  enabled: boolean,
): Promise<void> {
  const { error } = await supabase
    .from("notification_preferences")
    .upsert(
      { user_id: userId, push_enabled: enabled },
      { onConflict: "user_id" },
    );

  if (error) throw error;
}

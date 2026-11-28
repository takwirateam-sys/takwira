import { supabase } from "@/libs/supabase";

import { User } from "@supabase/supabase-js";

export async function sendPhoneCode(phone: string): Promise<void> {
  const { error } = await supabase.auth.signInWithOtp({ phone });

  if (error) throw error;
}

export async function verifyPhoneCode(
  phone: string,
  code: string,
): Promise<User | null> {
  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token: code,
    type: "sms",
  });

  if (error) throw error;
  if (!data.session) throw new Error("Phone verification returned no session");
  return data.user;
}

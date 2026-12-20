import { supabase } from "@/libs/supabase";
import { unregisterCurrentPushToken } from "@/features/notifications/services/push-notifications.service";
import { queryClient } from "@/libs/tanstackquery/queryClient";
import type { Session, User } from "@supabase/supabase-js";
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type PropsWithChildren,
} from "react";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const authEventReceived = useRef(false);

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      authEventReceived.current = true;

      if (!mounted) return;

      setSession(nextSession);
      setLoading(false);

      if (!nextSession) {
        queryClient.clear();
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted || authEventReceived.current) return;

      if (error) {
        console.error("Session restoration error:", error);
        setSession(null);
      } else {
        setSession(data.session);
      }

      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      await unregisterCurrentPushToken();
    } catch (error) {
      console.warn("Could not unregister push token before sign out:", error);
    }

    const { error } = await supabase.auth.signOut();

    if (error) throw error;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

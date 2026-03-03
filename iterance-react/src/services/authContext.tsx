// AuthContext.tsx
import { createContext, useContext, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../supabase-client.ts";
import type { Profile } from "../services/types.tsx";

// 1. Update the type definition so useAuth() knows 'profile' exists
const AuthContext = createContext<{
  session: Session | null;
  profile: Profile | null; // Added
  loading: boolean;
}>({
  session: null,
  profile: null, // Added
  loading: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);

  // 1. Initialize profile from LocalStorage so it "just knows"
  const [profile, setProfile] = useState<Profile | null>(() => {
    const saved = localStorage.getItem("user_profile");
    return saved ? JSON.parse(saved) : null;
  });

  const [loading, setLoading] = useState(!profile); // If we have a saved profile, don't show loading screen

  useEffect(() => {
    const fetchProfile = async (userId: string) => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (data) {
        setProfile(data);
        // 2. Save it for next time
        localStorage.setItem("user_profile", JSON.stringify(data));
      }
      setLoading(false);
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        fetchProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
        localStorage.removeItem("user_profile"); // Clear on logout
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ session, profile, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for easy access
export const useAuth = () => useContext(AuthContext);

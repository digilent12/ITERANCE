import { supabase } from "../supabase-client";

export const authService = {
  async signUp(email: string, pass: string, name: string) {
    return await supabase.auth.signUp({
      email,
      password: pass,
      options: { data: { display_name: name } },
    });
  },

  async signIn(email: string, pass: string) {
    return await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });
  },

  async signOut() {
    return await supabase.auth.signOut();
  },
};

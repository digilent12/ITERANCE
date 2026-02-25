import { supabase } from "../supabase-client";

export const timeManager = {
  /**
   * Checks if the user's stored date is different from today.
   * Returns true if it's a new day, false otherwise.
   */
  isNewDay: async (user_id: string): Promise<boolean> => {
    const { data, error } = await supabase
      .from("profiles")
      .select("current_date")
      .eq("id", user_id)
      .single();

    if (error || !data?.current_date) return false;

    const today = new Date().toLocaleDateString("en-CA");

    // Using !== handles the "new day" logic regardless of
    // whether the clock moved forward or backward.
    console.log("today:", today);
console.log("stored:", data.current_date);
    return today !== data.current_date;
    
  },

  /**
   * Updates the database with the current local date.
   */
  updateStoredDate: async (user_id: string): Promise<string | null> => {
    const today = new Date().toLocaleDateString("en-CA");

    const { error } = await supabase
      .from("profiles")
      .update({ current_date: today })
      .eq("id", user_id);

    if (error) {
      console.error("Error updating date:", error.message);
      return null;
    }

    return today;
  },
};

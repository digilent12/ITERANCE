export interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  currentDay: number;
  current_date: Date;
  goals_locked: boolean;
  beta_access: boolean;
  day_completed: boolean;
  admin_access: boolean;
  previous_done: boolean;
}

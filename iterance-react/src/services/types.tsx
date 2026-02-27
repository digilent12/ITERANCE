export interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  currentDay: number;
  currentDate: Date;
  beta_access: boolean;
}

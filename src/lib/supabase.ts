import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
  },
});

export interface UserProgress {
  id: string;
  user_id: string;
  level: number;
  total_xp: number;
  current_streak: number;
  last_activity_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  text: string;
  details?: string | null;
  category: string;
  xp_reward: number;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  quest_date?: string | null;
}

export interface ShoppingItem {
  id: string;
  user_id: string;
  name: string;
  category: string;
  checked: boolean;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface WritingPage {
  id: string;
  user_id: string;
  title: string;
  content: string;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  status: 'planning' | 'in_progress' | 'completed' | 'on_hold';
  color: string;
  quest_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectSubtask {
  id: string;
  project_id: string;
  user_id: string;
  title: string;
  description: string | null;
  completed: boolean;
  position: number;
  quest_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Treat {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  milestone_type: 'quests_completed' | 'level_reached' | 'streak_reached';
  milestone_value: number;
  is_recurring: boolean;
  last_claimed_at: string | null;
  times_claimed: number;
  created_at: string;
  updated_at: string;
}

export interface FoodLog {
  id: string;
  user_id: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  food_name: string;
  portion: string;
  calories: number | null;
  log_date: string;
  xp_reward: number;
  created_at: string;
  updated_at: string;
}

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

export type UserProfile = {
  id: string;
  user_id: string;
  role: 'admin' | 'employee';
  full_name?: string;
  created_at: string;
};

export type Category = {
  id: string;
  name: string;
  created_at: string;
};

export type Supplier = {
  id: string;
  name: string;
  contact?: string;
  created_at: string;
};

export type Expense = {
  id: string;
  user_id: string;
  amount: number;
  category_id?: string;
  supplier_id?: string;
  date: string;
  description?: string;
  locked: boolean;
  created_at: string;
  categories?: Category;
  suppliers?: Supplier;
  user_profiles?: UserProfile;
};

export type Closure = {
  id: string;
  date: string;
  user_id: string;
  closed_at: string;
};
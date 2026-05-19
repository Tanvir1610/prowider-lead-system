import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Client-side Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side Supabase client (same key for this project)
export const createServerClient = () =>
  createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      services: {
        Row: { id: number; name: string; created_at: string };
      };
      providers: {
        Row: {
          id: number;
          name: string;
          monthly_quota: number;
          leads_received: number;
          created_at: string;
        };
      };
      leads: {
        Row: {
          id: string;
          customer_name: string;
          phone_number: string;
          city: string;
          service_id: number;
          description: string | null;
          created_at: string;
        };
      };
      lead_assignments: {
        Row: {
          id: string;
          lead_id: string;
          provider_id: number;
          assigned_at: string;
        };
      };
    };
  };
};

import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let _supabase: SupabaseClient | null = null;
let _serverClient: SupabaseClient | null = null;

// Client-side Supabase client
export function getSupabase() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase URL and anon key are required");
  }

  if (!_supabase) {
    _supabase = createClient(supabaseUrl, supabaseAnonKey);
  }

  return _supabase;
}

// Server-side client with service role (lazy initialization)
export function createServerClient() {
  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error("Supabase URL and service role key are required");
  }

  if (!_serverClient) {
    _serverClient = createClient(supabaseUrl, supabaseServiceKey);
  }

  return _serverClient;
}

// Check if Supabase is configured
export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

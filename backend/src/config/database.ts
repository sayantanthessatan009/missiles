import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseClient: SupabaseClient | null = null;

export function initDatabase(): void {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY environment variables are required.');
  }

  supabaseClient = createClient(supabaseUrl, supabaseKey);
  console.log('✓ Supabase client initialized');
}

export function getSupabase(): SupabaseClient {
  if (!supabaseClient) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return supabaseClient;
}
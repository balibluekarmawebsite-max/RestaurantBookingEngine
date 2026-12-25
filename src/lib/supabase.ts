/**
 * Supabase client factory.
 *
 * Reads VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (set in .env — see
 * .env.example). When they are absent the app runs in demo mode: getSupabase()
 * returns null and the data layer falls back to local sample behavior, so the
 * site keeps working before a project is connected.
 *
 * The anon key is safe to ship to the browser; access is governed by the
 * Row-Level Security policies in supabase/migrations/0001_init.sql. Never put
 * the service_role key here.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./database.types";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

let client: SupabaseClient<Database> | null = null;

export function getSupabase(): SupabaseClient<Database> | null {
  if (!url || !anonKey) return null;
  if (!client) {
    // Persist the staff auth session in the browser only; on the server there
    // is no storage and no authenticated rendering, so keep it stateless there.
    const isBrowser = typeof window !== "undefined";
    client = createClient<Database>(url, anonKey, {
      auth: {
        persistSession: isBrowser,
        autoRefreshToken: isBrowser,
        detectSessionInUrl: isBrowser,
      },
    });
  }
  return client;
}

import { createClient } from "@supabase/supabase-js";
import { supabaseUrl, publishableKey } from "./config";

export const supabase =
  supabaseUrl && publishableKey
    ? createClient(supabaseUrl, publishableKey, {
        auth: {
          persistSession: import.meta.env.VITE_CRM_PUBLIC_DEMO !== "true",
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null;

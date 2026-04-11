import { createClient } from "@supabase/supabase-js";

export function getSupabaseServerClient() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const hasPlaceholderUrl = url === "https://your-project-ref.supabase.co";
  const hasPlaceholderKey = serviceRoleKey === "your-service-role-key";

  if (!url || !serviceRoleKey || hasPlaceholderUrl || hasPlaceholderKey) {
    throw new Error(
      "Supabase n'est pas configure. Renseigne SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY dans .env.local."
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}

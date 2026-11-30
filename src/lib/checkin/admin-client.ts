import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { isAdminEmail } from "@/lib/admin/allowlist";

/** Bearer header for the signed-in admin. The server re-checks the allowlist. */
export async function checkinAuthHeaders() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Sign in to continue.");
  return { Authorization: `Bearer ${data.session.access_token}` };
}

export function useAdminAccess() {
  const [access, setAccess] = useState<"loading" | "out" | "denied" | "admin">("loading");
  useEffect(() => {
    let alive = true;
    const update = (email?: string | null) => {
      if (alive) setAccess(!email ? "out" : isAdminEmail(email) ? "admin" : "denied");
    };
    supabase.auth
      .getUser()
      .then(({ data }) => update(data.user?.email))
      .catch(() => update());
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      update(session?.user.email),
    );
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);
  return access;
}

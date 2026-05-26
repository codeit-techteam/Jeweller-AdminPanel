import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

/**
 * POST /api/admin/boutique-notify
 * Inserts a custom notification for a jeweller when their store is rejected.
 * Uses the service role key to bypass RLS.
 * Requires SUPABASE_SERVICE_ROLE_KEY in environment variables.
 */
export async function POST(req: NextRequest) {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!serviceRoleKey || !supabaseUrl) {
    // Graceful degradation: DB trigger already sends a generic rejection notification.
    return NextResponse.json(
      { success: false, message: "Service role key not configured — DB trigger notification still sent." },
      { status: 200 },
    );
  }

  let body: { jeweller_user_id: string; boutique_id: string; reason: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid JSON body" }, { status: 400 });
  }

  const { jeweller_user_id, boutique_id, reason } = body;
  if (!jeweller_user_id || !boutique_id || !reason?.trim()) {
    return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
  }

  const adminSupabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  const { error } = await adminSupabase.from("notifications").insert({
    user_id: jeweller_user_id,
    title: "Store Review Feedback",
    body: reason.trim(),
    type: "approval",
    data: { boutiqueId: boutique_id },
  });

  if (error) {
    console.error("[boutique-notify] Failed to insert notification:", error.message);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

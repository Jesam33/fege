import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/server";

// Records the bag when a customer taps WhatsApp checkout. All validation and
// pricing happens in the place_order database function.
export async function POST(request: Request) {
  if (!isSupabaseConfigured) return new Response(null, { status: 204 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return new Response(null, { status: 400 });

  const { error } = await createPublicClient().rpc("place_order", {
    p_reference: body.reference,
    p_items: body.items,
  });
  if (error) {
    console.error("place_order failed:", error.message);
    return new Response(null, { status: 400 });
  }
  return new Response(null, { status: 201 });
}

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSupabaseConfigured) return new Response(null, { status: 204 });
  const body = await request.json().catch(() => null);
  if (typeof body?.productId !== "string") return new Response(null, { status: 400 });

  const { error } = await createPublicClient().rpc("request_restock", { p_product_id: body.productId });
  if (error) {
    console.error("request_restock failed:", error.message);
    return new Response(null, { status: 400 });
  }
  return new Response(null, { status: 201 });
}

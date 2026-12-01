import { createLocalCustomOrder, hasSupabaseConfig } from "@/lib/local-store";
import type { CustomOrderDetails } from "@/lib/custom-order-types";
import { cloudflareDataConfigured, createD1CustomOrder } from "@/lib/cloudflare-data.server";

export type CustomOrderInput = {
  customerName: string;
  phone: string;
  email?: string | undefined;
  occasion?: string | undefined;
  description: string;
  budget?: string | undefined;
  deliveryDate?: string | undefined;
  details: CustomOrderDetails;
};

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/**
 * Saves a custom cake request using the privileged admin client so the
 * browser can never tamper with status or reference fields.
 */
export async function submitCustomOrder(input: CustomOrderInput): Promise<{ reference: string }> {
  if (cloudflareDataConfigured()) return createD1CustomOrder(input);
  if (!hasSupabaseConfig()) {
    return createLocalCustomOrder(input);
  }

  const supabase = await admin();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const query = supabase.from("custom_orders" as any);

  const { data, error } = await query
    .insert({
      customer_name: input.customerName,
      phone: input.phone,
      email: input.email ?? null,
      occasion: input.occasion ?? null,
      description: input.description,
      budget: input.budget ?? null,
      delivery_date: input.deliveryDate ?? null,
      details: input.details,
    })
    .select("reference")
    .single();

  if (error) throw new Error(error.message);

  const row = data as unknown as { reference: string } | null;
  if (!row?.reference) throw new Error("Could not create custom order reference");
  return { reference: row.reference };
}

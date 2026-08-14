export type CustomOrderInput = {
  customerName: string;
  phone: string;
  email?: string | undefined;
  occasion?: string | undefined;
  description: string;
  budget?: string | undefined;
  deliveryDate?: string | undefined;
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
  const supabase = await admin();

  const { data, error } = await supabase
    .from("custom_orders")
    .insert({
      customer_name: input.customerName,
      phone: input.phone,
      email: input.email ?? null,
      occasion: input.occasion ?? null,
      description: input.description,
      budget: input.budget ?? null,
      delivery_date: input.deliveryDate ?? null,
    })
    .select("reference")
    .single();

  if (error) throw new Error(error.message);
  return { reference: data.reference };
}

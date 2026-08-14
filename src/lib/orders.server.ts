import { createClient } from "@supabase/supabase-js";

export type OrderInput = {
  customerName: string;
  phone: string;
  email?: string | undefined;
  deliveryDate: string;
  notes?: string | undefined;
  items: Array<{
    slug: string;
    size?: string | null | undefined;
    flavour?: string | null | undefined;
    quantity: number;
  }>;
};

function client() {
  const url = process.env["VITE_SUPABASE_URL"] ?? import.meta.env["VITE_SUPABASE_URL"];
  const key =
    process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ??
    import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  return createClient(url as string, key as string, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Prices are re-read from the database so the total can never be set by the
 * browser. Returns the saved order reference.
 */
export async function placeOrder(input: OrderInput): Promise<{ reference: string }> {
  const supabase = client();
  const slugs = [...new Set(input.items.map((item) => item.slug))];

  const { data: cakes, error: cakesError } = await supabase
    .from("cakes")
    .select("id, name, slug, price")
    .in("slug", slugs);
  if (cakesError) throw new Error(cakesError.message);

  const bySlug = new Map((cakes ?? []).map((cake) => [cake.slug, cake]));
  const lines = input.items.map((item) => {
    const cake = bySlug.get(item.slug);
    if (!cake) throw new Error(`"${item.slug}" is no longer available`);
    return {
      cake_id: cake.id,
      cake_name: cake.name,
      size: item.size ?? null,
      flavour: item.flavour ?? null,
      quantity: item.quantity,
      unit_price: Number(cake.price),
    };
  });

  const total = lines.reduce((sum, line) => sum + line.quantity * line.unit_price, 0);

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      customer_name: input.customerName,
      phone: input.phone,
      email: input.email ?? null,
      delivery_date: input.deliveryDate,
      notes: input.notes ?? null,
      total,
    })
    .select("id, reference")
    .single();
  if (orderError) throw new Error(orderError.message);

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(lines.map((line) => ({ ...line, order_id: order.id })));
  if (itemsError) throw new Error(itemsError.message);

  return { reference: order.reference };
}

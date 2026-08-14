import { createCheckoutSession, stripeConfigured } from "./stripe.server";

export type OrderInput = {
  customerName: string;
  phone: string;
  email?: string | undefined;
  deliveryDate: string;
  notes?: string | undefined;
  origin: string;
  items: Array<{
    slug: string;
    size?: string | null | undefined;
    flavour?: string | null | undefined;
    quantity: number;
  }>;
};

/**
 * Orders are written with the privileged client so the browser can never read
 * or forge customer records; the payload is validated and re-priced first.
 */
async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

const client = admin;

/**
 * Prices are re-read from the database so the total can never be set by the
 * browser. Returns the saved order reference and, when card payments are
 * configured, a Stripe Checkout URL to send the customer to.
 */
export async function placeOrder(
  input: OrderInput,
): Promise<{ reference: string; checkoutUrl: string | null }> {

  const supabase = await client();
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

  if (!stripeConfigured()) {
    return { reference: order.reference, checkoutUrl: null };
  }

  const session = await createCheckoutSession({
    reference: order.reference,
    email: input.email ?? null,
    origin: input.origin,
    lines: lines.map((line) => ({
      cakeName: line.cake_name,
      size: line.size,
      flavour: line.flavour,
      quantity: line.quantity,
      unitPrice: line.unit_price,
    })),
  });

  await supabase
    .from("orders")
    .update({ stripe_session_id: session.id })
    .eq("id", order.id);

  return { reference: order.reference, checkoutUrl: session.url };
}

/** Marks an order paid from a verified Stripe event. */
export async function markOrderPaid(reference: string, sessionId: string | null) {
  const supabase = await admin();
  const { error } = await supabase
    .from("orders")
    .update({
      payment_status: "paid",
      paid_at: new Date().toISOString(),
      status: "confirmed",
      ...(sessionId ? { stripe_session_id: sessionId } : {}),
    })
    .eq("reference", reference);
  if (error) throw new Error(error.message);
}


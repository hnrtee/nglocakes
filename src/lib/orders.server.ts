import { createCheckoutSession, stripeConfigured } from "./stripe.server";
import { createPayPalOrder, paypalConfigured } from "./paypal.server";
import {
  createLocalOrder,
  getFallbackCakes,
  hasSupabaseConfig,
  markLocalOrderPaid,
  updateLocalOrderPaymentSession,
} from "@/lib/local-store";
import {
  cloudflareDataConfigured,
  createD1Order,
  findD1Cake,
  markD1OrderPaid,
  updateD1OrderPayment,
} from "@/lib/cloudflare-data.server";

export type OrderInput = {
  customerName: string;
  phone: string;
  email?: string | undefined;
  deliveryDate: string;
  notes?: string | undefined;
  origin: string;
  paymentMethod?: "stripe" | "paypal" | "manual";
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
  if (cloudflareDataConfigured()) {
    const lines = await Promise.all(
      input.items.map(async (item) => {
        const cake = await findD1Cake(item.slug);
        if (!cake) throw new Error(`"${item.slug}" is no longer available`);
        const size = item.size ?? cake.sizes[0] ?? null;
        if (size && !cake.sizes.includes(size)) throw new Error(`Invalid size for ${cake.name}`);
        const flavour = cake.product_type === "taster_box" ? null : item.flavour;
        if (cake.product_type === "loaf" && (!flavour || !cake.flavours.includes(flavour))) {
          throw new Error(`Choose an available flavour for ${cake.name}`);
        }
        return { cake, size, flavour: flavour ?? null, quantity: item.quantity };
      }),
    );
    const saved = await createD1Order({
      customerName: input.customerName,
      phone: input.phone,
      email: input.email,
      deliveryDate: input.deliveryDate,
      notes: input.notes,
      items: lines,
    });
    const paymentLines = lines.map((line) => ({
      cakeName: line.cake.name,
      size: line.size,
      flavour: line.flavour,
      quantity: line.quantity,
      unitPrice: line.cake.price,
    }));
    if (input.paymentMethod === "manual") return { reference: saved.reference, checkoutUrl: null };
    if (input.paymentMethod === "stripe" && stripeConfigured()) {
      const session = await createCheckoutSession({
        reference: saved.reference,
        email: input.email ?? null,
        origin: input.origin,
        lines: paymentLines,
      });
      await updateD1OrderPayment(saved.id, session.id);
      return { reference: saved.reference, checkoutUrl: session.url };
    }
    if (paypalConfigured()) {
      const paypal = await createPayPalOrder({
        reference: saved.reference,
        email: input.email ?? null,
        origin: input.origin,
        lines: paymentLines.map((line) => ({ name: line.cakeName, ...line })),
      });
      await updateD1OrderPayment(saved.id, paypal.id);
      return { reference: saved.reference, checkoutUrl: paypal.approveUrl };
    }
    return { reference: saved.reference, checkoutUrl: null };
  }
  if (!hasSupabaseConfig()) {
    const saved = createLocalOrder({
      customerName: input.customerName,
      phone: input.phone,
      email: input.email,
      deliveryDate: input.deliveryDate,
      notes: input.notes,
      items: input.items,
    });
    const catalogue = new Map(getFallbackCakes().map((cake) => [cake.slug, cake]));
    const localLines = input.items.map((item) => {
      const cake = catalogue.get(item.slug);
      if (!cake) throw new Error(`"${item.slug}" is no longer available`);
      return {
        cakeName: cake.name,
        size: item.size ?? cake.sizes[0] ?? null,
        flavour: cake.product_type === "taster_box" ? null : (item.flavour ?? null),
        quantity: item.quantity,
        unitPrice: Number(cake.price),
      };
    });

    if (input.paymentMethod === "manual") return saved;

    if (input.paymentMethod === "stripe" && stripeConfigured()) {
      const session = await createCheckoutSession({
        reference: saved.reference,
        email: input.email ?? null,
        origin: input.origin,
        lines: localLines,
      });
      updateLocalOrderPaymentSession(saved.reference, session.id);
      return { reference: saved.reference, checkoutUrl: session.url };
    }

    if (paypalConfigured()) {
      const paypalOrder = await createPayPalOrder({
        reference: saved.reference,
        email: input.email ?? null,
        origin: input.origin,
        lines: localLines.map((line) => ({ name: line.cakeName, ...line })),
      });
      updateLocalOrderPaymentSession(saved.reference, paypalOrder.id);
      return { reference: saved.reference, checkoutUrl: paypalOrder.approveUrl };
    }

    if (stripeConfigured()) {
      const session = await createCheckoutSession({
        reference: saved.reference,
        email: input.email ?? null,
        origin: input.origin,
        lines: localLines,
      });
      updateLocalOrderPaymentSession(saved.reference, session.id);
      return { reference: saved.reference, checkoutUrl: session.url };
    }

    return saved;
  }

  const supabase = await client();
  const slugs = [...new Set(input.items.map((item) => item.slug))];

  const { data: cakes, error: cakesError } = await supabase
    .from("cakes")
    .select("id, name, slug, price, sizes, flavours, product_type, is_available")
    .in("slug", slugs);
  if (cakesError) throw new Error(cakesError.message);

  const bySlug = new Map((cakes ?? []).map((cake) => [cake.slug, cake]));
  const lines = input.items.map((item) => {
    const cake = bySlug.get(item.slug);
    if (!cake || !cake.is_available) throw new Error(`"${item.slug}" is no longer available`);
    const size = item.size ?? cake.sizes[0] ?? null;
    if (size && !cake.sizes.includes(size)) throw new Error(`Invalid size for ${cake.name}`);
    const flavour = cake.product_type === "taster_box" ? null : item.flavour;
    if (cake.product_type === "loaf" && (!flavour || !cake.flavours.includes(flavour))) {
      throw new Error(`Choose an available flavour for ${cake.name}`);
    }
    return {
      cake_id: cake.id,
      cake_name: cake.name,
      size,
      flavour: flavour ?? null,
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

  if (input.paymentMethod === "manual") {
    return { reference: order.reference, checkoutUrl: null };
  }

  const preferredMethod = input.paymentMethod ?? (stripeConfigured() ? "stripe" : "paypal");

  if (preferredMethod === "stripe" && stripeConfigured()) {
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

    await supabase.from("orders").update({ stripe_session_id: session.id }).eq("id", order.id);

    return { reference: order.reference, checkoutUrl: session.url };
  }

  if (preferredMethod === "paypal" && paypalConfigured()) {
    const paypalOrder = await createPayPalOrder({
      reference: order.reference,
      email: input.email ?? null,
      origin: input.origin,
      lines: lines.map((line) => ({
        name: line.cake_name,
        size: line.size,
        flavour: line.flavour,
        quantity: line.quantity,
        unitPrice: line.unit_price,
      })),
    });

    await supabase.from("orders").update({ stripe_session_id: paypalOrder.id }).eq("id", order.id);

    return { reference: order.reference, checkoutUrl: paypalOrder.approveUrl };
  }

  if (stripeConfigured()) {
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

    await supabase.from("orders").update({ stripe_session_id: session.id }).eq("id", order.id);

    return { reference: order.reference, checkoutUrl: session.url };
  }

  if (paypalConfigured()) {
    const paypalOrder = await createPayPalOrder({
      reference: order.reference,
      email: input.email ?? null,
      origin: input.origin,
      lines: lines.map((line) => ({
        name: line.cake_name,
        size: line.size,
        flavour: line.flavour,
        quantity: line.quantity,
        unitPrice: line.unit_price,
      })),
    });

    await supabase.from("orders").update({ stripe_session_id: paypalOrder.id }).eq("id", order.id);

    return { reference: order.reference, checkoutUrl: paypalOrder.approveUrl };
  }

  return { reference: order.reference, checkoutUrl: null };
}

/** Marks an order paid from a verified Stripe event. */
export async function markOrderPaid(reference: string, sessionId: string | null) {
  if (cloudflareDataConfigured()) {
    await markD1OrderPaid(reference, sessionId);
    return;
  }
  if (!hasSupabaseConfig()) {
    markLocalOrderPaid(reference, sessionId);
    return;
  }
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

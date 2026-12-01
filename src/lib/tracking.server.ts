import { findLocalOrders, hasSupabaseConfig } from "@/lib/local-store";
import { cloudflareDataConfigured, findD1Orders } from "@/lib/cloudflare-data.server";

export type TrackedItem = {
  cakeName: string;
  size: string | null;
  flavour: string | null;
  quantity: number;
};

export type TrackedOrder = {
  reference: string;
  status: string;
  deliveryDate: string;
  placedAt: string;
  total: number;
  paid: boolean;
  items: TrackedItem[];
};

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/**
 * Looks up orders by exact order reference or exact email. Only order-status
 * fields are returned — never the customer's name, phone or notes — so the
 * lookup cannot be used to harvest personal details.
 */
export async function findOrders(query: string): Promise<TrackedOrder[]> {
  if (cloudflareDataConfigured()) {
    const orders = await findD1Orders(query.trim());
    return orders.map((order) => ({
      reference: order.reference,
      status: order.status,
      deliveryDate: order.delivery_date,
      placedAt: order.created_at,
      total: order.total,
      paid: Boolean(order.paid_at),
      items: order.items.map((item) => ({
        cakeName: item.cake_name,
        size: item.size,
        flavour: item.flavour,
        quantity: item.quantity,
      })),
    }));
  }
  if (!hasSupabaseConfig()) {
    return findLocalOrders(query);
  }

  const supabase = await admin();
  const value = query.trim();
  const isEmail = value.includes("@");

  let request = supabase
    .from("orders")
    .select("id, reference, status, delivery_date, created_at, total, paid_at")
    .order("created_at", { ascending: false })
    .limit(isEmail ? 5 : 1);

  request = isEmail
    ? request.ilike("email", value)
    : request.ilike("reference", value.replace(/\s+/g, ""));

  const { data: orders, error } = await request;
  if (error) throw new Error(error.message);
  if (!orders || orders.length === 0) return [];

  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select("order_id, cake_name, size, flavour, quantity")
    .in(
      "order_id",
      orders.map((order) => order.id),
    );
  if (itemsError) throw new Error(itemsError.message);

  return orders.map((order) => ({
    reference: order.reference,
    status: order.status,
    deliveryDate: order.delivery_date,
    placedAt: order.created_at,
    total: Number(order.total),
    paid: Boolean(order.paid_at),
    items: (items ?? [])
      .filter((item) => item.order_id === order.id)
      .map((item) => ({
        cakeName: item.cake_name,
        size: item.size,
        flavour: item.flavour,
        quantity: item.quantity,
      })),
  }));
}

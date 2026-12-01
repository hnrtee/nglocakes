import { env } from "cloudflare:workers";
import type { CustomOrderDetails } from "@/lib/custom-order-types";

export type DbCake = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  image_key: string;
  sizes: string[];
  flavours: string[];
  flavour_images: Record<string, string>;
  is_available: boolean;
  display_order: number;
  product_type: "loaf" | "taster_box";
};

export type DbOrder = {
  id: string;
  reference: string;
  customer_name: string;
  phone: string;
  email: string | null;
  delivery_date: string;
  notes: string | null;
  total: number;
  status: string;
  payment_status: string;
  paid_at: string | null;
  created_at: string;
  items: Array<{
    cake_name: string;
    size: string | null;
    flavour: string | null;
    quantity: number;
    unit_price: number;
  }>;
};

export type DbCustomOrder = {
  id: string;
  reference: string;
  customer_name: string;
  phone: string;
  email: string | null;
  occasion: string | null;
  description: string;
  budget: string | null;
  delivery_date: string | null;
  status: string;
  created_at: string;
  details: CustomOrderDetails | null;
};

type CakeRow = Omit<DbCake, "sizes" | "flavours" | "flavour_images" | "is_available" | "price"> & {
  price: number | string;
  sizes_json: string;
  flavours_json: string;
  flavour_images_json: string;
  is_available: number;
};

const parseJson = <T>(value: string | null | undefined, fallback: T): T => {
  try {
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};

const cakeFromRow = (row: CakeRow): DbCake => ({
  ...row,
  price: Number(row.price),
  sizes: parseJson<string[]>(row.sizes_json, []),
  flavours: parseJson<string[]>(row.flavours_json, []),
  flavour_images: parseJson<Record<string, string>>(row.flavour_images_json, {}),
  is_available: Boolean(row.is_available),
});

export const d1 = (): D1Database | null => env.DB ?? null;
export const mediaBucket = (): R2Bucket | null => env.MEDIA ?? null;
export const cloudflareDataConfigured = (): boolean => Boolean(d1());

export async function listD1Cakes(availableOnly = false): Promise<DbCake[]> {
  const db = d1();
  if (!db) return [];
  const query = `SELECT * FROM cakes ${availableOnly ? "WHERE is_available = 1" : ""} ORDER BY display_order ASC`;
  const { results = [] } = await db.prepare(query).all<CakeRow>();
  return results.map(cakeFromRow);
}

export async function findD1Cake(slug: string): Promise<DbCake | null> {
  const db = d1();
  if (!db) return null;
  const row = await db
    .prepare("SELECT * FROM cakes WHERE slug = ? AND is_available = 1")
    .bind(slug)
    .first<CakeRow>();
  return row ? cakeFromRow(row) : null;
}

export async function saveD1Cake(cake: DbCake): Promise<void> {
  const db = d1();
  if (!db) throw new Error("Cloudflare D1 is not connected.");
  await db
    .prepare(
      `INSERT INTO cakes (id, name, slug, tagline, description, price, image_key, sizes_json, flavours_json, flavour_images_json, is_available, display_order, product_type)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name, tagline=excluded.tagline, description=excluded.description, price=excluded.price, image_key=excluded.image_key, sizes_json=excluded.sizes_json, flavours_json=excluded.flavours_json, flavour_images_json=excluded.flavour_images_json, is_available=excluded.is_available, display_order=excluded.display_order, product_type=excluded.product_type`,
    )
    .bind(
      cake.id,
      cake.name,
      cake.slug,
      cake.tagline,
      cake.description,
      cake.price,
      cake.image_key,
      JSON.stringify(cake.sizes),
      JSON.stringify(cake.flavours),
      JSON.stringify(cake.flavour_images),
      Number(cake.is_available),
      cake.display_order,
      cake.product_type,
    )
    .run();
}

export async function createD1Cake(input: Omit<DbCake, "id" | "display_order">): Promise<void> {
  const display = await d1()
    ?.prepare("SELECT COALESCE(MAX(display_order), 0) + 1 AS value FROM cakes")
    .first<{ value: number }>();
  await saveD1Cake({
    ...input,
    id: crypto.randomUUID(),
    display_order: Number(display?.value ?? 1),
  });
}

export async function getD1Gallery(): Promise<Array<{ image: string; alt: string }>> {
  const db = d1();
  if (!db) return [];
  const row = await db
    .prepare("SELECT value_json FROM site_content WHERE key = ?")
    .bind("custom_order_gallery")
    .first<{ value_json: string }>();
  return parseJson<Array<{ image: string; alt: string }>>(row?.value_json, []);
}

export async function saveD1Gallery(gallery: Array<{ image: string; alt: string }>): Promise<void> {
  const db = d1();
  if (!db) throw new Error("Cloudflare D1 is not connected.");
  await db
    .prepare(
      "INSERT INTO site_content (key, value_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at",
    )
    .bind("custom_order_gallery", JSON.stringify(gallery), new Date().toISOString())
    .run();
}

export async function createD1Order(input: {
  customerName: string;
  phone: string;
  email?: string | undefined;
  deliveryDate: string;
  notes?: string | undefined;
  items: Array<{ cake: DbCake; size: string | null; flavour: string | null; quantity: number }>;
}) {
  const db = d1();
  if (!db) throw new Error("Cloudflare D1 is not connected.");
  const id = crypto.randomUUID();
  const reference = `NGL-${crypto.randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase()}`;
  const total = input.items.reduce((sum, item) => sum + item.cake.price * item.quantity, 0);
  const statements = [
    db
      .prepare(
        "INSERT INTO orders (id, reference, customer_name, phone, email, delivery_date, notes, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        id,
        reference,
        input.customerName,
        input.phone,
        input.email ?? null,
        input.deliveryDate,
        input.notes ?? null,
        total,
      ),
    ...input.items.map((item) =>
      db
        .prepare(
          "INSERT INTO order_items (id, order_id, cake_id, cake_name, size, flavour, quantity, unit_price) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        )
        .bind(
          crypto.randomUUID(),
          id,
          item.cake.id,
          item.cake.name,
          item.size,
          item.flavour,
          item.quantity,
          item.cake.price,
        ),
    ),
  ];
  await db.batch(statements);
  return { id, reference, total };
}

export async function updateD1OrderPayment(id: string, paymentSessionId: string): Promise<void> {
  const db = d1();
  if (!db) return;
  await db
    .prepare("UPDATE orders SET payment_session_id = ? WHERE id = ?")
    .bind(paymentSessionId, id)
    .run();
}

export async function markD1OrderPaid(reference: string, sessionId: string | null): Promise<void> {
  const db = d1();
  if (!db) return;
  await db
    .prepare(
      "UPDATE orders SET payment_status = 'paid', paid_at = ?, status = 'confirmed', payment_session_id = COALESCE(?, payment_session_id) WHERE reference = ?",
    )
    .bind(new Date().toISOString(), sessionId, reference)
    .run();
}

export async function listD1Orders(): Promise<DbOrder[]> {
  const db = d1();
  if (!db) return [];
  const { results: orders = [] } = await db
    .prepare("SELECT * FROM orders ORDER BY created_at DESC")
    .all<Omit<DbOrder, "items" | "total"> & { total: number | string }>();
  const { results: items = [] } = await db
    .prepare("SELECT order_id, cake_name, size, flavour, quantity, unit_price FROM order_items")
    .all<{
      order_id: string;
      cake_name: string;
      size: string | null;
      flavour: string | null;
      quantity: number;
      unit_price: number | string;
    }>();
  return orders.map((order) => ({
    ...order,
    total: Number(order.total),
    items: items
      .filter((item) => item.order_id === order.id)
      .map(({ order_id: _, ...item }) => ({ ...item, unit_price: Number(item.unit_price) })),
  }));
}

export async function setD1OrderStatus(reference: string, status: string): Promise<void> {
  const db = d1();
  if (!db) throw new Error("Cloudflare D1 is not connected.");
  await db
    .prepare("UPDATE orders SET status = ? WHERE reference = ?")
    .bind(status, reference)
    .run();
}

export async function findD1Orders(value: string): Promise<DbOrder[]> {
  const db = d1();
  if (!db) return [];
  const isEmail = value.includes("@");
  const query = isEmail
    ? "SELECT * FROM orders WHERE lower(email) = lower(?) ORDER BY created_at DESC LIMIT 5"
    : "SELECT * FROM orders WHERE lower(reference) = lower(?) LIMIT 1";
  const { results = [] } = await db
    .prepare(query)
    .bind(value.replace(/\s+/g, ""))
    .all<Omit<DbOrder, "items" | "total"> & { total: number | string }>();
  const all = await listD1Orders();
  return all.filter((order) => results.some((row) => row.id === order.id));
}

export async function createD1CustomOrder(input: {
  customerName: string;
  phone: string;
  email?: string | undefined;
  occasion?: string | undefined;
  description: string;
  budget?: string | undefined;
  deliveryDate?: string | undefined;
  details: CustomOrderDetails;
}): Promise<{ reference: string }> {
  const db = d1();
  if (!db) throw new Error("Cloudflare D1 is not connected.");
  const reference = `CUST-${crypto.randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase()}`;
  await db
    .prepare(
      "INSERT INTO custom_orders (id, reference, customer_name, phone, email, occasion, description, budget, delivery_date, details_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(
      crypto.randomUUID(),
      reference,
      input.customerName,
      input.phone,
      input.email ?? null,
      input.occasion ?? null,
      input.description,
      input.budget ?? null,
      input.deliveryDate ?? null,
      JSON.stringify(input.details),
    )
    .run();
  return { reference };
}

export async function listD1CustomOrders(): Promise<DbCustomOrder[]> {
  const db = d1();
  if (!db) return [];
  const { results = [] } = await db
    .prepare("SELECT * FROM custom_orders ORDER BY created_at DESC")
    .all<Omit<DbCustomOrder, "details"> & { details_json: string }>();
  return results.map(({ details_json, ...order }) => ({
    ...order,
    details: parseJson<CustomOrderDetails | null>(details_json, null),
  }));
}

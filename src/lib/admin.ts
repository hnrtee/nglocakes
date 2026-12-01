import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  createLocalCake,
  findLocalCustomOrders,
  getFallbackCakes,
  getFallbackCustomGallery,
  hasSupabaseConfig,
  listLocalOrdersAdmin,
  updateLocalCake,
  updateFallbackCustomGallery,
  updateLocalOrderStatus,
} from "@/lib/local-store";
import type { CustomOrderDetails } from "@/lib/custom-order-types";

const adminSessionLifetimeMs = 8 * 60 * 60 * 1000;

export type AdminRole = "owner" | "staff";

export type AdminSession = {
  username: string;
  role: AdminRole;
  expiresAt: number;
};

export function getOwnerUsername(): string {
  return (
    process.env["ADMIN_OWNER_USERNAME"] ??
    process.env["ADMIN_USERNAME"] ??
    process.env["VITE_ADMIN_OWNER_USERNAME"] ??
    "owner"
  );
}

export function getStaffUsernames(): string[] {
  return (process.env["ADMIN_STAFF_USERNAMES"] ?? process.env["VITE_ADMIN_STAFF_USERNAMES"] ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export function getAdminUsername(): string {
  return getOwnerUsername();
}

export function getAdminRoleForUsername(username: string): AdminRole | null {
  const normalized = username.trim();
  const owner = getOwnerUsername();
  if (!normalized) return null;
  if (normalized === owner) return "owner";
  if (getStaffUsernames().includes(normalized)) return "staff";
  return null;
}

export async function hashPassword(value: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(value);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function resolveAdminPasswordHash(role: AdminRole = "owner"): Promise<string> {
  const configuredHash =
    role === "owner"
      ? (process.env["ADMIN_OWNER_PASSWORD_HASH"] ??
        process.env["ADMIN_PASSWORD_HASH"] ??
        process.env["VITE_ADMIN_OWNER_PASSWORD_HASH"] ??
        process.env["VITE_ADMIN_PASSWORD_HASH"])
      : (process.env["ADMIN_STAFF_PASSWORD_HASH"] ?? process.env["VITE_ADMIN_STAFF_PASSWORD_HASH"]);
  if (configuredHash) return configuredHash.trim();

  const configuredPassword =
    role === "owner"
      ? (process.env["ADMIN_OWNER_PASSWORD"] ??
        process.env["ADMIN_PASSWORD"] ??
        process.env["VITE_ADMIN_OWNER_PASSWORD"] ??
        process.env["VITE_ADMIN_PASSWORD"])
      : (process.env["ADMIN_STAFF_PASSWORD"] ?? process.env["VITE_ADMIN_STAFF_PASSWORD"]);
  if (configuredPassword) return hashPassword(configuredPassword.trim());

  return hashPassword(role === "owner" ? "owner" : "staff");
}

export async function verifyAdminCredentials(
  username: string,
  password: string,
): Promise<{ valid: boolean; role: AdminRole | null }> {
  const normalizedUsername = username.trim();
  const role = getAdminRoleForUsername(normalizedUsername);
  if (!role) return { valid: false, role: null };

  const expectedHash = await resolveAdminPasswordHash(role);
  const providedHash = await hashPassword(password);
  return { valid: providedHash === expectedHash, role };
}

export async function getAdminSessionFromRequest(): Promise<AdminSession | null> {
  const { getAdminSessionFromRequest: getSessionFromServer } = await import("@/lib/admin.server");
  return getSessionFromServer();
}

export async function setAdminSession(session: AdminSession): Promise<string> {
  const { setAdminSession: setSessionOnServer } = await import("@/lib/admin.server");
  return setSessionOnServer(session);
}

export async function clearAdminSession(): Promise<void> {
  const { clearAdminSession: clearSessionOnServer } = await import("@/lib/admin.server");
  return clearSessionOnServer();
}

export function verifyAdminToken(token: string): boolean {
  return (
    token ===
    (process.env["ADMIN_TOKEN"] ?? process.env["VITE_ADMIN_TOKEN"] ?? "local-admin-dev-token")
  );
}

export async function requireAdminSession(requiredRole?: AdminRole): Promise<AdminSession> {
  const { requireAdminSession: requireSessionOnServer } = await import("@/lib/admin.server");
  return requireSessionOnServer(requiredRole);
}

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export type AdminCake = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  image_key: string;
  sizes: string[];
  flavours: string[];
  is_available: boolean;
  display_order: number;
  product_type: "loaf" | "taster_box";
  flavour_images: Record<string, string>;
};

export type AdminOrder = {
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

export type AdminCustomOrder = {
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

export async function listAdminCakes(): Promise<AdminCake[]> {
  const d1 = await import("@/lib/cloudflare-data.server");
  if (d1.cloudflareDataConfigured()) return d1.listD1Cakes();
  if (!hasSupabaseConfig()) {
    return getFallbackCakes() as AdminCake[];
  }

  const supabase = await admin();
  const { data, error } = await supabase
    .from("cakes")
    .select(
      "id, name, slug, tagline, description, price, image_key, sizes, flavours, is_available, display_order, product_type, flavour_images",
    )
    .order("display_order", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as AdminCake[];
}

export async function listAdminOrders(): Promise<AdminOrder[]> {
  const d1 = await import("@/lib/cloudflare-data.server");
  if (d1.cloudflareDataConfigured()) return d1.listD1Orders();
  if (!hasSupabaseConfig()) {
    return listLocalOrdersAdmin();
  }

  const supabase = await admin();
  const { data: orders, error: ordersError } = await supabase
    .from("orders")
    .select(
      "id, reference, customer_name, phone, email, delivery_date, notes, total, status, payment_status, paid_at, created_at",
    )
    .order("created_at", { ascending: false });

  if (ordersError) throw new Error(ordersError.message);
  if (!orders || orders.length === 0) return [];

  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select("order_id, cake_name, size, flavour, quantity, unit_price")
    .in(
      "order_id",
      orders.map((order) => order.id),
    );

  if (itemsError) throw new Error(itemsError.message);

  return (orders ?? []).map((order) => ({
    id: order.id,
    reference: order.reference,
    customer_name: order.customer_name,
    phone: order.phone,
    email: order.email,
    delivery_date: order.delivery_date,
    notes: order.notes,
    total: Number(order.total),
    status: order.status,
    payment_status: order.payment_status,
    paid_at: order.paid_at,
    created_at: order.created_at,
    items: (items ?? [])
      .filter((item) => item.order_id === order.id)
      .map((item) => ({
        cake_name: item.cake_name,
        size: item.size,
        flavour: item.flavour,
        quantity: item.quantity,
        unit_price: Number(item.unit_price),
      })),
  }));
}

export async function listAdminCustomOrders(): Promise<AdminCustomOrder[]> {
  const d1 = await import("@/lib/cloudflare-data.server");
  if (d1.cloudflareDataConfigured()) {
    return (await d1.listD1CustomOrders()).map((order) => ({
      ...order,
      details: order.details ?? null,
    }));
  }
  if (!hasSupabaseConfig()) {
    return findLocalCustomOrders().map((order) => ({ ...order, details: order.details ?? null }));
  }

  const supabase = await admin();
  const { data, error } = await supabase
    .from("custom_orders")
    .select(
      "id, reference, customer_name, phone, email, occasion, description, budget, delivery_date, status, created_at, details",
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((order) => ({
    ...order,
    status: order.status ?? "pending",
    details: (order.details as CustomOrderDetails | null) ?? null,
  }));
}

export const adminAuthSchema = z.object({
  token: z.string().trim().min(1).optional().or(z.literal("")),
});
export const adminLoginSchema = z.object({
  username: z.string().trim().min(1).max(80),
  password: z.string().min(1).max(200),
});
export const adminSessionSchema = z.object({}).passthrough();
const bundledImageKeys = [
  "vanilla",
  "chocolate",
  "redvelvet",
  "apple",
  "lemon",
  "almond",
  "carrot",
  "celebration",
] as const;
const mediaReferenceSchema = z.union([
  z.enum(bundledImageKeys),
  z
    .string()
    .trim()
    .regex(/^\/media\/[a-f0-9-]{36}\.(?:jpg|png|webp)$/, "Upload an image to R2 first."),
]);
const productTypeSchema = z.enum(["loaf", "taster_box"]);
const flavourImagesSchema = z.record(z.string().trim().min(1).max(40), mediaReferenceSchema);

export const getAdminSession = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => adminSessionSchema.parse(data))
  .handler(async () => {
    const session = await getAdminSessionFromRequest();
    if (!session) return { authenticated: false, role: null, username: null };
    return { authenticated: true, role: session.role, username: session.username };
  });

export const logoutAdmin = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => adminSessionSchema.parse(data))
  .handler(async () => {
    await clearAdminSession();
    return { ok: true };
  });

export const loginAdmin = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => adminLoginSchema.parse(data))
  .handler(async ({ data }) => {
    const authResult = await verifyAdminCredentials(data.username, data.password);
    if (!authResult.valid || !authResult.role) throw new Error("Invalid username or password");

    const session: AdminSession = {
      username: data.username,
      role: authResult.role,
      expiresAt: Date.now() + adminSessionLifetimeMs,
    };
    const { setAdminSession: setSessionOnServer } = await import("@/lib/admin.server");
    await setSessionOnServer(session);
    return { role: authResult.role, username: data.username };
  });

export const listProducts = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => adminAuthSchema.parse(data))
  .handler(async () => {
    await requireAdminSession();
    return listAdminCakes();
  });

export const getCustomGalleryAdmin = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => adminAuthSchema.parse(data))
  .handler(async () => {
    await requireAdminSession();
    const d1 = await import("@/lib/cloudflare-data.server");
    if (d1.cloudflareDataConfigured()) return d1.getD1Gallery();
    if (!hasSupabaseConfig()) return getFallbackCustomGallery();

    const supabase = await admin();
    const { data, error } = await supabase
      .from("site_content")
      .select("value")
      .eq("key", "custom_order_gallery")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return Array.isArray(data?.value) ? data.value : [];
  });

export const listOrders = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => adminAuthSchema.parse(data))
  .handler(async () => {
    await requireAdminSession();
    return listAdminOrders();
  });

export const listCustomOrders = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => adminAuthSchema.parse(data))
  .handler(async () => {
    await requireAdminSession();
    return listAdminCustomOrders();
  });

export const updateOrderStatusAction = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string().trim().min(1).optional().or(z.literal("")),
      reference: z.string().trim().min(1),
      status: z.string().trim().min(1).max(40),
    }),
  )
  .handler(async ({ data }) => {
    await requireAdminSession("owner");

    const d1 = await import("@/lib/cloudflare-data.server");
    if (d1.cloudflareDataConfigured()) {
      await d1.setD1OrderStatus(data.reference, data.status);
      return { ok: true };
    }

    if (!hasSupabaseConfig()) {
      return updateLocalOrderStatus(data.reference, data.status);
    }

    const supabase = await admin();
    const { error } = await supabase
      .from("orders")
      .update({ status: data.status })
      .eq("reference", data.reference);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateCakeAction = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string().trim().min(1).optional().or(z.literal("")),
      id: z.string().trim().min(1),
      name: z.string().trim().min(2).max(120),
      tagline: z.string().trim().min(2).max(200),
      description: z.string().trim().min(10).max(1800),
      price: z.number().min(1),
      image_key: mediaReferenceSchema.optional(),
      is_available: z.boolean(),
      sizes: z.array(z.string().trim().min(1).max(40)).max(20),
      flavours: z.array(z.string().trim().min(1).max(40)).max(20),
      display_order: z.number().int().min(0),
      product_type: productTypeSchema,
      flavour_images: flavourImagesSchema,
    }),
  )
  .handler(async ({ data }) => {
    await requireAdminSession("owner");

    const d1 = await import("@/lib/cloudflare-data.server");
    if (d1.cloudflareDataConfigured()) {
      const existing = (await d1.listD1Cakes()).find((cake) => cake.id === data.id);
      if (!existing) throw new Error("Product not found");
      await d1.saveD1Cake({
        ...existing,
        name: data.name,
        tagline: data.tagline,
        description: data.description,
        price: data.price,
        image_key: data.image_key ?? "vanilla",
        is_available: data.is_available,
        sizes: data.sizes,
        flavours: data.flavours,
        display_order: data.display_order,
        product_type: data.product_type,
        flavour_images: data.flavour_images,
      });
      return { ok: true };
    }

    if (!hasSupabaseConfig()) {
      return updateLocalCake({
        id: data.id,
        name: data.name,
        tagline: data.tagline,
        description: data.description,
        price: data.price,
        image_key: data.image_key ?? "vanilla",
        is_available: data.is_available,
        sizes: data.sizes,
        flavours: data.flavours,
        display_order: data.display_order,
        product_type: data.product_type,
        flavour_images: data.flavour_images,
      });
    }

    const supabase = await admin();
    const { error } = await supabase
      .from("cakes")
      .update({
        name: data.name,
        tagline: data.tagline,
        description: data.description,
        price: data.price,
        image_key: data.image_key ?? "vanilla",
        is_available: data.is_available,
        sizes: data.sizes,
        flavours: data.flavours,
        display_order: data.display_order,
        product_type: data.product_type,
        flavour_images: data.flavour_images,
      })
      .eq("id", data.id);

    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const createCakeAction = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      token: z.string().trim().min(1).optional().or(z.literal("")),
      name: z.string().trim().min(2).max(120),
      slug: z.string().trim().min(2).max(120),
      tagline: z.string().trim().min(2).max(200),
      description: z.string().trim().min(10).max(1800),
      price: z.number().min(1),
      image_key: mediaReferenceSchema.default("vanilla"),
      sizes: z.array(z.string().trim().min(1).max(40)).max(20).default(["6 inch", "8 inch"]),
      flavours: z.array(z.string().trim().min(1).max(40)).max(20).default(["Vanilla"]),
      is_available: z.boolean().default(true),
      product_type: productTypeSchema,
      flavour_images: flavourImagesSchema.default({}),
    }),
  )
  .handler(async ({ data }) => {
    await requireAdminSession("owner");

    const d1 = await import("@/lib/cloudflare-data.server");
    if (d1.cloudflareDataConfigured()) {
      await d1.createD1Cake({
        name: data.name,
        slug: data.slug,
        tagline: data.tagline,
        description: data.description,
        price: data.price,
        image_key: data.image_key,
        sizes: data.sizes,
        flavours: data.flavours,
        is_available: data.is_available,
        product_type: data.product_type,
        flavour_images: data.flavour_images,
      });
      return { ok: true };
    }

    if (!hasSupabaseConfig()) {
      return createLocalCake({
        name: data.name,
        slug: data.slug,
        tagline: data.tagline,
        description: data.description,
        price: data.price,
        image_key: data.image_key,
        sizes: data.sizes,
        flavours: data.flavours,
        is_available: data.is_available,
        product_type: data.product_type,
        flavour_images: data.flavour_images,
      });
    }

    const supabase = await admin();
    const { error } = await supabase.from("cakes").insert({
      name: data.name,
      slug: data.slug,
      tagline: data.tagline,
      description: data.description,
      price: data.price,
      image_key: data.image_key,
      sizes: data.sizes,
      flavours: data.flavours,
      is_available: data.is_available,
      product_type: data.product_type,
      flavour_images: data.flavour_images,
      display_order: Date.now() % 100000,
    });

    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateCustomGalleryAction = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        token: z.string().trim().optional().or(z.literal("")),
        gallery: z
          .array(
            z.object({
              image: mediaReferenceSchema,
              alt: z.string().trim().min(5).max(240),
            }),
          )
          .min(1)
          .max(12),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    await requireAdminSession("owner");
    const d1 = await import("@/lib/cloudflare-data.server");
    if (d1.cloudflareDataConfigured()) {
      await d1.saveD1Gallery(data.gallery);
      return { ok: true };
    }
    if (!hasSupabaseConfig()) return updateFallbackCustomGallery(data.gallery);

    const supabase = await admin();
    const { error } = await supabase.from("site_content").upsert({
      key: "custom_order_gallery",
      value: data.gallery,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** One-time owner-only export from the legacy Supabase database. */
export const exportLegacySupabaseData = createServerFn({ method: "POST" })
  .validator((value: unknown) => adminSessionSchema.parse(value))
  .handler(async () => {
    await requireAdminSession("owner");
    if (!hasSupabaseConfig()) {
      throw new Error("Legacy Supabase credentials are not configured on this deployment.");
    }
    const supabase = await admin();
    const tables = ["cakes", "orders", "order_items", "custom_orders", "site_content"] as const;
    const exported: Record<string, unknown[]> = {};
    for (const table of tables) {
      const { data, error } = await supabase.from(table).select("*");
      if (error) throw new Error(`Could not export ${table}: ${error.message}`);
      exported[table] = data ?? [];
    }
    return {
      exportedAt: new Date().toISOString(),
      source: "legacy-supabase",
      payload: JSON.stringify({
        exportedAt: new Date().toISOString(),
        source: "legacy-supabase",
        tables: exported,
      }),
    };
  });

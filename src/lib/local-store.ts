import type { CustomOrderDetails } from "@/lib/custom-order-types";

export type LocalCake = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  image_key: string;
  sizes: string[];
  flavours: string[];
  display_order: number;
  product_type: "loaf" | "taster_box";
  flavour_images: Record<string, string>;
  is_available: boolean;
};

export type GallerySlide = { image: string; alt: string };

export type LocalOrderItem = {
  order_id: string;
  cake_name: string;
  size: string | null;
  flavour: string | null;
  quantity: number;
  unit_price: number;
};

export type LocalOrder = {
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
  created_at: string;
  paid_at: string | null;
  stripe_session_id: string | null;
  items: LocalOrderItem[];
};

export type LocalCustomOrder = {
  id: string;
  reference: string;
  customer_name: string;
  phone: string;
  email: string | null;
  occasion: string | null;
  description: string;
  budget: string | null;
  delivery_date: string | null;
  created_at: string;
  status?: string;
  details?: CustomOrderDetails;
};

type LocalStore = {
  orders: Map<string, LocalOrder>;
  customOrders: Map<string, LocalCustomOrder>;
};

declare global {
  var __nglocakes_local_store__: LocalStore | undefined;
}

const FALLBACK_CAKES: LocalCake[] = [
  {
    id: "cake-loaf",
    name: "Cake Loaf",
    slug: "cake-loaf",
    tagline: "A soft, generous loaf baked for sharing — or keeping close.",
    description:
      "Our everyday cake loaf is mixed and baked by hand, with one simple size and a flavour for every kind of afternoon. Pick the flavour that feels like home and we will bake it fresh for you.",
    price: 120,
    image_key: "lemon",
    sizes: ["Standard loaf"],
    flavours: ["Vanilla", "Chocolate", "Red Velvet", "Lemon"],
    display_order: 1,
    product_type: "loaf",
    flavour_images: {
      Vanilla: "vanilla",
      Chocolate: "chocolate",
      "Red Velvet": "redvelvet",
      Lemon: "lemon",
    },
    is_available: true,
  },
  {
    id: "taster-box",
    name: "Taster Box",
    slug: "taster-box",
    tagline: "All our favourite flavours, gathered into one beautiful box.",
    description:
      "Meet the range before choosing your celebration cake. This fixed tasting box includes a fresh portion of every listed flavour, packed for sharing, comparing and finding the one you love most.",
    price: 150,
    image_key: "celebration",
    sizes: ["Standard tasting box"],
    flavours: ["Vanilla", "Chocolate", "Red Velvet", "Lemon", "Carrot", "Almond"],
    display_order: 2,
    product_type: "taster_box",
    flavour_images: {},
    is_available: true,
  },
];

const FALLBACK_CUSTOM_GALLERY: GallerySlide[] = [
  {
    image: "custom-princess-one",
    alt: "Pink princess cake with ornate crown topper and pearl piping",
  },
  {
    image: "custom-tailored-perfection",
    alt: "Floral pink and ivory cake finished with gold lettering",
  },
  {
    image: "custom-wedding-gold-front",
    alt: "White and gold wedding cake with floral arrangement and chandelier detail",
  },
  {
    image: "custom-ivory-butterflies",
    alt: "Ivory square cake decorated with gold butterflies and textured flowers",
  },
  {
    image: "custom-wedding-gold-full",
    alt: "Two tier white and gold wedding cake displayed with floral ceremony decor",
  },
  {
    image: "custom-blue-sixteen",
    alt: "Blue and white sixteenth birthday cake with metallic gold spheres",
  },
];

function ensureStore(): LocalStore {
  if (typeof globalThis !== "undefined") {
    const store = globalThis.__nglocakes_local_store__;
    if (store) return store;

    const nextStore: LocalStore = {
      orders: new Map<string, LocalOrder>(),
      customOrders: new Map<string, LocalCustomOrder>(),
    };
    globalThis.__nglocakes_local_store__ = nextStore;
    return nextStore;
  }

  return { orders: new Map(), customOrders: new Map() };
}

export function hasSupabaseConfig(): boolean {
  const env = typeof process !== "undefined" ? (process.env ?? {}) : {};
  return Boolean(
    env["SUPABASE_URL"] && env["SUPABASE_PUBLISHABLE_KEY"] && env["SUPABASE_SERVICE_ROLE_KEY"],
  );
}

export function getFallbackCakes(): LocalCake[] {
  const cakes =
    (globalThis as typeof globalThis & { __nglocakes_fallback_cakes__?: LocalCake[] })
      .__nglocakes_fallback_cakes__ ?? FALLBACK_CAKES;
  return structuredClone(cakes);
}

export function getFallbackCustomGallery(): GallerySlide[] {
  const gallery =
    (globalThis as typeof globalThis & { __nglocakes_gallery__?: GallerySlide[] })
      .__nglocakes_gallery__ ?? FALLBACK_CUSTOM_GALLERY;
  return structuredClone(gallery);
}

export function updateFallbackCustomGallery(gallery: GallerySlide[]) {
  (
    globalThis as typeof globalThis & { __nglocakes_gallery__?: GallerySlide[] }
  ).__nglocakes_gallery__ = structuredClone(gallery);
  return { ok: true };
}

function createReference(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${random}`;
}

export function createLocalOrder(input: {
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
}) {
  const store = ensureStore();
  const reference = createReference("NG");
  const items = input.items.map((item) => {
    const cake = getFallbackCakes().find((candidate) => candidate.slug === item.slug) ?? null;
    if (!cake || !cake.is_available) throw new Error(`"${item.slug}" is no longer available`);
    const size = item.size ?? cake.sizes[0] ?? null;
    if (size && !cake.sizes.includes(size)) throw new Error(`Invalid size for ${cake.name}`);
    const flavour = cake.product_type === "taster_box" ? null : item.flavour;
    if (cake.product_type === "loaf" && (!flavour || !cake.flavours.includes(flavour))) {
      throw new Error(`Choose an available flavour for ${cake.name}`);
    }
    const unitPrice = Number(cake?.price ?? 0);
    return {
      order_id: reference,
      cake_name: cake?.name ?? item.slug,
      size,
      flavour: flavour ?? null,
      quantity: item.quantity,
      unit_price: unitPrice,
    } satisfies LocalOrderItem;
  });

  const total = items.reduce((sum, line) => sum + line.quantity * line.unit_price, 0);
  const order: LocalOrder = {
    id: reference,
    reference,
    customer_name: input.customerName,
    phone: input.phone,
    email: input.email ?? null,
    delivery_date: input.deliveryDate,
    notes: input.notes ?? null,
    total,
    status: "pending",
    payment_status: "pending",
    created_at: new Date().toISOString(),
    paid_at: null,
    stripe_session_id: null,
    items,
  };

  store.orders.set(reference, order);

  return {
    reference,
    checkoutUrl: null,
  };
}

export function listLocalOrdersAdmin(): Array<{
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
}> {
  const store = ensureStore();

  return Array.from(store.orders.values())
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((order) => ({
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
      items: order.items.map((item) => ({
        cake_name: item.cake_name,
        size: item.size,
        flavour: item.flavour,
        quantity: item.quantity,
        unit_price: item.unit_price,
      })),
    }));
}

export function findLocalOrders(query: string): Array<{
  reference: string;
  status: string;
  deliveryDate: string;
  placedAt: string;
  total: number;
  paid: boolean;
  items: Array<{ cakeName: string; size: string | null; flavour: string | null; quantity: number }>;
}> {
  const value = query.trim();
  const store = ensureStore();
  const orders = Array.from(store.orders.values()).filter((order) => {
    if (!value) return false;
    if (value.includes("@")) {
      return (order.email ?? "").toLowerCase() === value.toLowerCase();
    }
    return order.reference.toLowerCase() === value.toLowerCase();
  });

  return orders
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((order) => ({
      reference: order.reference,
      status: order.status,
      deliveryDate: order.delivery_date,
      placedAt: order.created_at,
      total: Number(order.total),
      paid: Boolean(order.paid_at),
      items: order.items.map((item) => ({
        cakeName: item.cake_name,
        size: item.size,
        flavour: item.flavour,
        quantity: item.quantity,
      })),
    }));
}

export function markLocalOrderPaid(reference: string, sessionId: string | null) {
  const store = ensureStore();
  const order = store.orders.get(reference);
  if (!order) return;

  store.orders.set(reference, {
    ...order,
    payment_status: "paid",
    paid_at: new Date().toISOString(),
    status: "confirmed",
    stripe_session_id: sessionId ?? order.stripe_session_id,
  });
}

export function updateLocalOrderPaymentSession(reference: string, sessionId: string) {
  const store = ensureStore();
  const order = store.orders.get(reference);
  if (!order) return { ok: false };
  store.orders.set(reference, { ...order, stripe_session_id: sessionId });
  return { ok: true };
}

export function updateLocalOrderStatus(reference: string, status: string) {
  const store = ensureStore();
  const order = store.orders.get(reference);
  if (!order) return { ok: false };

  store.orders.set(reference, {
    ...order,
    status,
  });

  return { ok: true };
}

export function createLocalCustomOrder(input: {
  customerName: string;
  phone: string;
  email?: string | undefined;
  occasion?: string | undefined;
  description: string;
  budget?: string | undefined;
  deliveryDate?: string | undefined;
  details: CustomOrderDetails;
}) {
  const store = ensureStore();
  const reference = createReference("CUST");
  const order: LocalCustomOrder = {
    id: reference,
    reference,
    customer_name: input.customerName,
    phone: input.phone,
    email: input.email ?? null,
    occasion: input.occasion ?? null,
    description: input.description,
    budget: input.budget ?? null,
    delivery_date: input.deliveryDate ?? null,
    created_at: new Date().toISOString(),
    status: "pending",
    details: input.details,
  };

  store.customOrders.set(reference, order);
  return { reference };
}

export function findLocalCustomOrders(): Array<{
  id: string;
  reference: string;
  customer_name: string;
  phone: string;
  email: string | null;
  occasion: string | null;
  description: string;
  budget: string | null;
  delivery_date: string | null;
  created_at: string;
  status: string;
  details: CustomOrderDetails | undefined;
}> {
  const store = ensureStore();
  return Array.from(store.customOrders.values())
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((order) => ({
      id: order.id,
      reference: order.reference,
      customer_name: order.customer_name,
      phone: order.phone,
      email: order.email,
      occasion: order.occasion,
      description: order.description,
      budget: order.budget,
      delivery_date: order.delivery_date,
      created_at: order.created_at,
      status: order.status ?? "pending",
      details: order.details,
    }));
}

export function createLocalCake(input: {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  image_key: string;
  sizes: string[];
  flavours: string[];
  is_available: boolean;
  product_type: "loaf" | "taster_box";
  flavour_images: Record<string, string>;
}) {
  const store = ensureStore();
  const cake = {
    id: `local-cake-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: input.name,
    slug: input.slug,
    tagline: input.tagline,
    description: input.description,
    price: input.price,
    image_key: input.image_key,
    sizes: input.sizes,
    flavours: input.flavours,
    display_order: Date.now() % 100000,
    is_available: input.is_available,
    product_type: input.product_type,
    flavour_images: input.flavour_images,
  } satisfies LocalCake;

  const fallback = getFallbackCakes();
  fallback.push(cake);
  (
    globalThis as typeof globalThis & {
      __nglocakes_fallback_cakes__?: LocalCake[];
    }
  ).__nglocakes_fallback_cakes__ = fallback;
  return { ok: true };
}

export function updateLocalCake(input: {
  id: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  image_key?: string;
  is_available: boolean;
  sizes: string[];
  flavours: string[];
  display_order: number;
  product_type: "loaf" | "taster_box";
  flavour_images: Record<string, string>;
}) {
  const fallback = getFallbackCakes();
  const idx = fallback.findIndex((cake) => cake.id === input.id);
  if (idx === -1) return { ok: false };

  fallback[idx] = {
    ...fallback[idx],
    name: input.name,
    tagline: input.tagline,
    description: input.description,
    price: input.price,
    image_key: input.image_key ?? fallback[idx]!.image_key,
    sizes: input.sizes,
    flavours: input.flavours,
    display_order: input.display_order,
    is_available: input.is_available,
    product_type: input.product_type,
    flavour_images: input.flavour_images,
  } as LocalCake;

  (
    globalThis as typeof globalThis & {
      __nglocakes_fallback_cakes__?: LocalCake[];
    }
  ).__nglocakes_fallback_cakes__ = fallback;
  return { ok: true };
}

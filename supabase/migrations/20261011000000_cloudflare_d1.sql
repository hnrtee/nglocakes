-- Apply with: wrangler d1 execute nglocakes --file=supabase/migrations/20261011000000_cloudflare_d1.sql
-- Despite its location, this migration targets Cloudflare D1 (SQLite), not Supabase.

CREATE TABLE IF NOT EXISTS cakes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  tagline TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  price REAL NOT NULL,
  image_key TEXT NOT NULL DEFAULT '',
  sizes_json TEXT NOT NULL DEFAULT '[]',
  flavours_json TEXT NOT NULL DEFAULT '[]',
  flavour_images_json TEXT NOT NULL DEFAULT '{}',
  is_available INTEGER NOT NULL DEFAULT 1,
  display_order INTEGER NOT NULL DEFAULT 0,
  product_type TEXT NOT NULL DEFAULT 'loaf' CHECK (product_type IN ('loaf', 'taster_box')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  delivery_date TEXT NOT NULL,
  notes TEXT,
  total REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  payment_status TEXT NOT NULL DEFAULT 'unpaid',
  paid_at TEXT,
  payment_session_id TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  cake_id TEXT,
  cake_name TEXT NOT NULL,
  size TEXT,
  flavour TEXT,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS custom_orders (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  occasion TEXT,
  description TEXT NOT NULL,
  budget TEXT,
  delivery_date TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS site_content (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_cakes_display_order ON cakes(display_order);
CREATE INDEX IF NOT EXISTS idx_orders_reference ON orders(reference);
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- The initial public catalogue keeps the storefront usable immediately after cutover.
INSERT OR IGNORE INTO cakes (
  id, name, slug, tagline, description, price, image_key, sizes_json, flavours_json,
  flavour_images_json, is_available, display_order, product_type
) VALUES
  (
    'catalog-cake-loaf', 'Cake Loaf', 'cake-loaf',
    'A soft, generous loaf baked for sharing — or keeping close.',
    'Our everyday cake loaf is mixed and baked by hand, with one simple size and a flavour for every kind of afternoon. Pick the flavour that feels like home and we will bake it fresh for you.',
    120, 'lemon', '["Standard loaf"]', '["Vanilla","Chocolate","Red Velvet","Lemon"]',
    '{"Vanilla":"vanilla","Chocolate":"chocolate","Red Velvet":"redvelvet","Lemon":"lemon"}', 1, 1, 'loaf'
  ),
  (
    'catalog-taster-box', 'Taster Box', 'taster-box',
    'All our favourite flavours, gathered into one beautiful box.',
    'Meet the range before choosing your celebration cake. This fixed tasting box includes a fresh portion of every listed flavour, packed for sharing, comparing and finding the one you love most.',
    150, 'celebration', '["Standard tasting box"]', '["Vanilla","Chocolate","Red Velvet","Lemon","Carrot","Almond"]',
    '{}', 1, 2, 'taster_box'
  );

INSERT OR IGNORE INTO site_content (key, value_json) VALUES (
  'custom_order_gallery',
  '[{"image":"celebration","alt":"A hand-finished celebration cake dressed for a special gathering"},{"image":"vanilla","alt":"A softly frosted vanilla cake made in the nglocakes kitchen"},{"image":"chocolate","alt":"A rich chocolate cake with a homely hand-finished texture"},{"image":"redvelvet","alt":"A red velvet cake prepared for a joyful occasion"}]'
);

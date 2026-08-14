CREATE TABLE public.cakes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  tagline TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  image_key TEXT NOT NULL DEFAULT '',
  sizes TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  flavours TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  is_available BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT ON public.cakes TO anon;
GRANT SELECT ON public.cakes TO authenticated;
GRANT ALL ON public.cakes TO service_role;
ALTER TABLE public.cakes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view available cakes" ON public.cakes FOR SELECT TO anon, authenticated USING (is_available = true);

CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE DEFAULT upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  delivery_date DATE NOT NULL,
  notes TEXT,
  total NUMERIC(10,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT INSERT ON public.orders TO anon;
GRANT INSERT ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can place an order" ON public.orders FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE TABLE public.order_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  cake_id UUID REFERENCES public.cakes(id) ON DELETE SET NULL,
  cake_name TEXT NOT NULL,
  size TEXT,
  flavour TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT INSERT ON public.order_items TO anon;
GRANT INSERT ON public.order_items TO authenticated;
GRANT ALL ON public.order_items TO service_role;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can add items to an order" ON public.order_items FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE INDEX idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX idx_cakes_display_order ON public.cakes(display_order);

INSERT INTO public.cakes (name, slug, tagline, description, price, image_key, sizes, flavours, display_order) VALUES
('Grandma''s Vanilla Bean', 'grandmas-vanilla-bean', 'Slow-baked with real vanilla pods', 'A tall, tender vanilla sponge layered with hand-whipped buttercream and finished with a rustic swirl. Made the way it has always been made: unhurried, by hand, in a warm kitchen.', 18000, 'vanilla', ARRAY['6 inch','8 inch','10 inch'], ARRAY['Classic Vanilla','Vanilla & Berry'], 1),
('Dark Cocoa Farmhouse', 'dark-cocoa-farmhouse', 'Deep, fudgy and unapologetic', 'Rich cocoa layers soaked in a light syrup, filled with dark chocolate ganache and dusted with cocoa. Rough-edged on purpose.', 22000, 'chocolate', ARRAY['6 inch','8 inch','10 inch'], ARRAY['Dark Chocolate','Chocolate Orange'], 2),
('Red Velvet Hearth', 'red-velvet-hearth', 'Buttermilk soft, cream cheese crowned', 'Our buttermilk red velvet with a tangy cream cheese frosting, crumbed along the sides the old-fashioned way.', 24000, 'redvelvet', ARRAY['6 inch','8 inch'], ARRAY['Classic Red Velvet'], 3),
('Cinnamon Apple Crumb', 'cinnamon-apple-crumb', 'Autumn in a tin', 'Stewed apples folded through a cinnamon-spiced batter, topped with a buttery oat crumb. Best served slightly warm.', 16000, 'apple', ARRAY['8 inch'], ARRAY['Apple Cinnamon'], 4),
('Lemon & Thyme Loaf', 'lemon-thyme-loaf', 'Bright, herby, gently sweet', 'A dense lemon loaf brushed with a thyme-infused syrup and a thin crackle of lemon glaze.', 12000, 'lemon', ARRAY['Standard loaf'], ARRAY['Lemon Thyme','Lemon Poppyseed'], 5),
('Honey Almond Rustic', 'honey-almond-rustic', 'Wildflower honey and toasted almonds', 'Almond meal keeps this one moist for days. Drizzled with wildflower honey and scattered with flaked almonds.', 20000, 'almond', ARRAY['6 inch','8 inch'], ARRAY['Honey Almond'], 6),
('Carrot & Walnut', 'carrot-walnut', 'Hand-grated, generously spiced', 'Freshly grated carrots, walnuts and warm spices under a thick cap of cream cheese frosting.', 21000, 'carrot', ARRAY['6 inch','8 inch','10 inch'], ARRAY['Carrot Walnut','Carrot (nut-free)'], 7),
('Celebration Tiered', 'celebration-tiered', 'For the days that matter', 'A two-tier cake finished in soft buttercream with fresh seasonal touches. Tell us the occasion and we bake to it.', 65000, 'celebration', ARRAY['Two tier','Three tier'], ARRAY['Vanilla','Chocolate','Red Velvet'], 8);
ALTER TABLE public.cakes
  ADD COLUMN product_type TEXT NOT NULL DEFAULT 'loaf'
    CHECK (product_type IN ('loaf', 'taster_box')),
  ADD COLUMN flavour_images JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE public.site_content (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT 'null'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT ON public.site_content TO anon;
GRANT SELECT ON public.site_content TO authenticated;
GRANT ALL ON public.site_content TO service_role;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view site content"
  ON public.site_content FOR SELECT TO anon, authenticated USING (true);

-- Order items retain their product name and price snapshots. Deleting the old
-- catalogue only nulls the optional product foreign key.
DELETE FROM public.cakes;

INSERT INTO public.cakes (
  name, slug, tagline, description, price, image_key, sizes, flavours,
  display_order, product_type, flavour_images
) VALUES
(
  'Cake Loaf',
  'cake-loaf',
  'A soft, generous loaf baked for sharing — or keeping close.',
  'Our everyday cake loaf is mixed and baked by hand, with one simple size and a flavour for every kind of afternoon. Pick the flavour that feels like home and we will bake it fresh for you.',
  120,
  'lemon',
  ARRAY['Standard loaf'],
  ARRAY['Vanilla', 'Chocolate', 'Red Velvet', 'Lemon'],
  1,
  'loaf',
  '{"Vanilla":"vanilla","Chocolate":"chocolate","Red Velvet":"redvelvet","Lemon":"lemon"}'::jsonb
),
(
  'Taster Box',
  'taster-box',
  'All our favourite flavours, gathered into one beautiful box.',
  'Meet the range before choosing your celebration cake. This fixed tasting box includes a fresh portion of every listed flavour, packed for sharing, comparing and finding the one you love most.',
  150,
  'celebration',
  ARRAY['Standard tasting box'],
  ARRAY['Vanilla', 'Chocolate', 'Red Velvet', 'Lemon', 'Carrot', 'Almond'],
  2,
  'taster_box',
  '{}'::jsonb
);

INSERT INTO public.site_content (key, value) VALUES (
  'custom_order_gallery',
  '[
    {"image":"celebration","alt":"A hand-finished celebration cake dressed for a special gathering"},
    {"image":"vanilla","alt":"A softly frosted vanilla cake made in the nglocakes kitchen"},
    {"image":"chocolate","alt":"A rich chocolate cake with a homely hand-finished texture"},
    {"image":"redvelvet","alt":"A red velvet cake prepared for a joyful occasion"}
  ]'::jsonb
);

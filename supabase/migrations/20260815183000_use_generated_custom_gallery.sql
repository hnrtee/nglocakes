INSERT INTO public.site_content (key, value)
VALUES (
  'custom_order_gallery',
  '[
  {"image":"custom-princess-one","alt":"Pink princess cake with ornate crown topper and pearl piping"},
  {"image":"custom-tailored-perfection","alt":"Floral pink and ivory cake finished with gold lettering"},
  {"image":"custom-wedding-gold-front","alt":"White and gold wedding cake with floral arrangement and chandelier detail"},
  {"image":"custom-ivory-butterflies","alt":"Ivory square cake decorated with gold butterflies and textured flowers"},
  {"image":"custom-wedding-gold-full","alt":"Two tier white and gold wedding cake displayed with floral ceremony decor"},
  {"image":"custom-blue-sixteen","alt":"Blue and white sixteenth birthday cake with metallic gold spheres"}
]'::jsonb
)
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value,
    updated_at = now();

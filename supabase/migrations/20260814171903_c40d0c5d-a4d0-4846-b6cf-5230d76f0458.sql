CREATE TABLE public.custom_orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE DEFAULT upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  customer_name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  occasion TEXT,
  description TEXT NOT NULL,
  budget TEXT,
  delivery_date DATE,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT INSERT ON public.custom_orders TO anon;
GRANT INSERT ON public.custom_orders TO authenticated;
GRANT ALL ON public.custom_orders TO service_role;
ALTER TABLE public.custom_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit a custom order request" ON public.custom_orders FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE INDEX idx_custom_orders_reference ON public.custom_orders(reference);
CREATE INDEX idx_custom_orders_email ON public.custom_orders(lower(email));
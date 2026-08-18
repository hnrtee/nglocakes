ALTER TABLE public.custom_orders
  ADD COLUMN details JSONB NOT NULL DEFAULT '{}'::jsonb;

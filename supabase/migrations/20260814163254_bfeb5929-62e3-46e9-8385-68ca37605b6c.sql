ALTER TABLE public.orders
  ADD COLUMN paid_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'unpaid',
  ADD COLUMN stripe_session_id TEXT;

CREATE INDEX idx_orders_reference ON public.orders(reference);
CREATE INDEX idx_orders_email ON public.orders(lower(email));
CREATE INDEX idx_orders_stripe_session ON public.orders(stripe_session_id);
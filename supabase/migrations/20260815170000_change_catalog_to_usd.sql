-- Catalogue prices are whole US dollar values. Existing order-item snapshots
-- deliberately remain unchanged so historical orders keep their original totals.
UPDATE public.cakes SET price = 120 WHERE slug = 'cake-loaf';
UPDATE public.cakes SET price = 150 WHERE slug = 'taster-box';

# nglocakes — Plan

## Goal

Build a stunning, rustic home-baked cake website for **nglocakes** with a full-screen hero on the homepage that opens a complete shop page with online ordering.

## Decisions from the brief

- **Brand feel**: Rustic home-baked — warm tones, cozy textures, hand-crafted aesthetic.
- **Homepage structure**: One full-screen hero section with a CTA that opens `/shop`.
- **Ordering**: Full online ordering, powered by our own backend (Lovable Cloud), not Shopify.
- **Content**: Placeholder cake products, descriptions, and prices to be replaced later.

## Implementation steps

1. **Enable Lovable Cloud (own backend)**
   - Provides the database, file storage, and server-side functions.
   - Cake products, prices, and customer orders all live in our own database — fully under your control.

2. **Database schema**
   - `cakes` table: name, slug, description, price, image URL, flavour/size options, availability, display order. Publicly readable.
   - `orders` table: customer name, phone, email, delivery date, notes, total, status.
   - `order_items` table: links an order to cakes with quantity, chosen options, and unit price.
   - Row-level security so anyone can browse cakes and submit an order, but nobody can read other people's orders.
   - Seed the `cakes` table with placeholder cakes in the migration itself so the shop is populated immediately.

3. **Design system**
   - Add warm, rustic color tokens to `src/styles.css` (cream, terracotta, warm brown, soft sage).
   - Load a hand-crafted-feeling font pair via the root route head.

4. **Home page (`/`)**
   - Full-screen hero with a generated image of rustic cakes.
   - Brand name, short tagline, and one prominent CTA button linking to `/shop`.
   - Route-specific SEO/social metadata.

5. **Shop page (`/shop`)**
   - Grid of cakes read from the database.
   - Each card shows image, name, short description, and price, linking to the cake's detail page.

6. **Cake detail page (`/shop/$slug`)**
   - Large image, full description, price, size/flavour options, quantity, and add-to-cart.

7. **Cart and checkout (`/cart`, `/checkout`)**
   - Cart held in React state and persisted to localStorage.
   - Checkout form collects name, phone, email, delivery date, and notes.
   - Submitting writes the order and its items to the database via a server function, then shows a confirmation with the order reference.
   - No card payments in this pass — orders are recorded and you confirm payment directly with the customer. Online card payment can be added later as a separate step.

8. **Placeholder imagery**
   - Generate the hero image and cake photos into `src/assets/` in the rustic home-baked style.

9. **Verify**
   - Walk the full flow in the preview: hero CTA to shop, cake detail, add to cart, checkout, order saved.

## Technical notes

- Backend is Lovable Cloud: Postgres database, storage, and server functions, all owned by this project.
- Reads of the cake catalogue happen through route loaders; order creation happens through a server function with validated input.
- Every new table gets explicit grants plus row-level security policies.

## Open item

- If you later want customers to pay online (card or transfer) rather than confirm with you directly, that's an add-on step we can plan separately.

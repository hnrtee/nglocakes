# nglocakes — Plan

## Goal
Build a stunning, rustic home-baked cake website for **nglocakes** with a full-screen hero on the homepage that opens a complete Shopify-powered shop page.

## Decisions from the brief
- **Brand feel**: Rustic home-baked — warm tones, cozy textures, hand-crafted aesthetic.
- **Homepage structure**: One full-screen hero section with a CTA that opens `/shop`.
- **Ordering**: Full online ordering via Shopify.
- **Content**: Placeholder cake products, descriptions, and prices to be replaced later.

## Implementation steps

1. **Enable Shopify backend**
   - Create a new Shopify development store for nglocakes.
   - Explain that the store is free to build on and should be claimed within 30 days to keep it.

2. **Set up the design system**
   - Add warm, rustic color tokens to `src/styles.css` (cream, terracotta, warm brown, soft sage).
   - Load a friendly, hand-crafted Google font pair via `src/routes/__root.tsx`.

3. **Build the home page (`/`)**
   - Full-screen hero with a generated hero image of rustic cakes.
   - Brand headline, short tagline, and a prominent CTA button linking to `/shop`.
   - Minimal navigation and footer.
   - Route-specific `head()` metadata for SEO/social.

4. **Build the shop page (`/shop`)**
   - Product grid of placeholder cakes.
   - Each product card shows image, name, short description, and price.
   - Clicking a product opens its detail page.
   - Route-specific `head()` metadata.

5. **Build the product detail page (`/shop/$productId`)**
   - Large product image, full description, price, add-to-cart button.
   - Variants if needed (size/flavor).
   - Route-specific `head()` metadata.

6. **Build cart and checkout**
   - Cart drawer or page showing selected items, quantities, and totals.
   - Checkout flow using Shopify Buy Button / Storefront API or Shopify checkout link.
   - Keep state in React and persist to localStorage.

7. **Generate placeholder images**
   - Create hero image and product images in `src/assets/` to match the rustic home-baked style.

8. **Verify and polish**
   - Ensure navigation, CTA, and shop flow work end-to-end.
   - Check build output and preview before finishing.

## Notes
- The placeholder products will be easy to swap with real photos/prices once the store is ready.
- Shopify will handle inventory, checkout, and payments.

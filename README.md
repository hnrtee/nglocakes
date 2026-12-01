# Sweet & Simple Cakes

nglocakes is a boutique cakes storefront with a product catalog, custom order flow, checkout, and order tracking.

## Local setup

This app is configured for Cloudflare Workers: D1 holds live catalogue, order and custom-order data, while R2 stores uploaded product and gallery images. Supabase is retained only as an owner-only legacy-data export source during migration.

### Required environment variables

Create a .env file in the project root with your own credentials:

```bash
STRIPE_SECRET_KEY="your-stripe-secret-key"
STRIPE_WEBHOOK_SECRET="your-stripe-webhook-secret"
PAYPAL_CLIENT_ID="your-paypal-client-id"
PAYPAL_CLIENT_SECRET="your-paypal-client-secret"
PAYPAL_ENVIRONMENT="sandbox-or-live"
```

For the temporary legacy export button in `/admin`, also set the existing production values:

```bash
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

Do not set `SUPABASE_PUBLISHABLE_KEY` in the Cloudflare Worker unless another legacy integration still needs it.

Catalogue prices and online payments use USD.
Use `PAYPAL_ENVIRONMENT="sandbox"` with PayPal sandbox credentials; any other value uses PayPal's
live API.

### Run locally

```bash
npm install
npm run dev
```

### Production build

```bash
npm run build
```

### Cloudflare cutover

Log in to the target Cloudflare account, then create the storage resources:

```bash
npx wrangler login
npx wrangler r2 bucket create nglocakes-media
npx wrangler d1 create nglocakes
```

Copy the `d1_databases` binding printed by the last command into `wrangler.jsonc` (using binding name `DB`). Apply the D1 schema and starter catalogue:

```bash
npx wrangler d1 execute nglocakes --remote --file=supabase/migrations/20261011000000_cloudflare_d1.sql
```

Set the payment and admin secrets with `wrangler secret put`, deploy, and sign into `/admin` as an owner. The overview includes **Export legacy Supabase data**, which downloads all retained legacy tables as JSON while the Supabase service-role credentials remain configured. Download and safeguard that export before removing the Supabase secrets.

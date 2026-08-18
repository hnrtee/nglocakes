# Sweet & Simple Cakes

nglocakes is a boutique cakes storefront with a product catalog, custom order flow, checkout, and order tracking.

## Local setup

This app is configured to run without Lovable Cloud. It uses a personal Supabase project when you provide environment variables, and automatically falls back to a built-in local in-memory store if those values are not configured.

### Required environment variables

Create a .env file in the project root with your own credentials:

```bash
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_PUBLISHABLE_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
STRIPE_SECRET_KEY="your-stripe-secret-key"
STRIPE_WEBHOOK_SECRET="your-stripe-webhook-secret"
PAYPAL_CLIENT_ID="your-paypal-client-id"
PAYPAL_CLIENT_SECRET="your-paypal-client-secret"
PAYPAL_ENVIRONMENT="sandbox-or-live"
```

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

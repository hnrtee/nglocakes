/**
 * Stripe Checkout helpers. All calls use the REST API directly so no Node-only
 * SDK is pulled into the worker runtime.
 */
const STRIPE_API = "https://api.stripe.com/v1";

export function stripeConfigured(): boolean {
  return Boolean(process.env["STRIPE_SECRET_KEY"]);
}

async function stripeRequest(path: string, body: URLSearchParams) {
  const key = process.env["STRIPE_SECRET_KEY"];
  if (!key) throw new Error("Card payments are not set up yet.");

  const response = await fetch(`${STRIPE_API}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  const payload = (await response.json()) as {
    id?: string;
    url?: string;
    error?: { message?: string };
  };

  if (!response.ok) {
    console.error("[stripe] request failed", path, payload.error?.message);
    throw new Error("We couldn't start the card payment. Please try again.");
  }
  return payload;
}

export type CheckoutLine = {
  cakeName: string;
  size: string | null;
  flavour: string | null;
  quantity: number;
  unitPrice: number;
};

/**
 * Creates a Stripe Checkout Session for an already-saved order. Amounts come
 * from the stored order lines, never from the browser.
 */
export async function createCheckoutSession(args: {
  reference: string;
  email: string | null;
  lines: CheckoutLine[];
  origin: string;
}): Promise<{ id: string; url: string }> {
  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("success_url", `${args.origin}/order/${args.reference}?paid=1`);
  body.set("cancel_url", `${args.origin}/order/${args.reference}?cancelled=1`);
  body.set("client_reference_id", args.reference);
  body.set("metadata[order_reference]", args.reference);
  if (args.email) body.set("customer_email", args.email);

  args.lines.forEach((line, index) => {
    const detail = [line.size, line.flavour].filter(Boolean).join(" · ");
    body.set(`line_items[${index}][quantity]`, String(line.quantity));
    body.set(`line_items[${index}][price_data][currency]`, "ngn");
    body.set(
      `line_items[${index}][price_data][unit_amount]`,
      String(Math.round(line.unitPrice * 100)),
    );
    body.set(`line_items[${index}][price_data][product_data][name]`, line.cakeName);
    if (detail) {
      body.set(`line_items[${index}][price_data][product_data][description]`, detail);
    }
  });

  const session = await stripeRequest("/checkout/sessions", body);
  if (!session.id || !session.url) throw new Error("Stripe did not return a checkout session.");
  return { id: session.id, url: session.url };
}

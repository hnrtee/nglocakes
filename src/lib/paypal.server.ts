import { markOrderPaid } from "./orders.server";

const PAYPAL_API =
  process.env["PAYPAL_ENVIRONMENT"] === "sandbox"
    ? "https://api-m.sandbox.paypal.com"
    : "https://api-m.paypal.com";

export function paypalConfigured(): boolean {
  return Boolean(process.env["PAYPAL_CLIENT_ID"] && process.env["PAYPAL_CLIENT_SECRET"]);
}

async function paypalAccessToken(): Promise<string> {
  const clientId = process.env["PAYPAL_CLIENT_ID"];
  const secret = process.env["PAYPAL_CLIENT_SECRET"];

  if (!clientId || !secret) {
    throw new Error("PayPal is not configured yet.");
  }

  const response = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
  });

  const payload = (await response.json()) as {
    access_token?: string;
    error_description?: string;
    error?: { description?: string };
  };
  if (!response.ok || !payload.access_token) {
    throw new Error(
      payload.error_description ?? payload.error?.description ?? "We couldn't connect to PayPal.",
    );
  }

  return payload.access_token;
}

export type PayPalCheckoutLine = {
  name: string;
  quantity: number;
  unitPrice: number;
  size: string | null;
  flavour: string | null;
};

export async function createPayPalOrder(args: {
  reference: string;
  email: string | null;
  origin: string;
  lines: PayPalCheckoutLine[];
}): Promise<{ id: string; approveUrl: string }> {
  const token = await paypalAccessToken();
  const items = args.lines.map((line) => ({
    name: [line.name, [line.size, line.flavour].filter(Boolean).join(" · ")]
      .filter(Boolean)
      .join(" — "),
    quantity: String(line.quantity),
    unit_amount: {
      currency_code: "USD",
      value: line.unitPrice.toFixed(2),
    },
  }));
  const amount = items.reduce(
    (sum, item) => sum + Number(item.unit_amount.value) * Number(item.quantity),
    0,
  );

  const payload = {
    intent: "CAPTURE",
    purchase_units: [
      {
        reference_id: args.reference,
        custom_id: args.reference,
        description: `Order ${args.reference}`,
        amount: {
          currency_code: "USD",
          value: amount.toFixed(2),
          breakdown: {
            item_total: {
              currency_code: "USD",
              value: amount.toFixed(2),
            },
          },
        },
        items,
      },
    ],
    application_context: {
      brand_name: "nglocakes",
      landing_page: "LOGIN",
      user_action: "PAY_NOW",
      return_url: `${args.origin}/order/${args.reference}?paid=1&provider=paypal`,
      cancel_url: `${args.origin}/order/${args.reference}?cancelled=1&provider=paypal`,
    },
  };

  const response = await fetch(`${PAYPAL_API}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as {
    id?: string;
    links?: Array<{ rel?: string; href?: string }>;
    name?: string;
    message?: string;
    details?: Array<{ description?: string; issue?: string }>;
  };

  if (!response.ok || !data.id) {
    const reason = data.details?.[0]?.description ?? data.message;
    console.error("[paypal] order creation failed", data.name, data.details);
    throw new Error(reason ?? "We couldn't start the PayPal payment.");
  }

  const approveUrl = data.links?.find((link) => link.rel === "approve")?.href;
  if (!approveUrl) {
    throw new Error("PayPal did not return an approval URL.");
  }

  return { id: data.id, approveUrl };
}

export async function capturePayPalOrder(
  paypalOrderId: string,
): Promise<{ status: string; reference: string | null }> {
  const token = await paypalAccessToken();
  const response = await fetch(`${PAYPAL_API}/v2/checkout/orders/${paypalOrderId}/capture`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const payload = (await response.json()) as {
    status?: string;
    purchase_units?: Array<{ custom_id?: string; reference_id?: string }>;
    error?: { message?: string };
  };

  if (!response.ok) {
    throw new Error(payload.error?.message ?? "We couldn't confirm the PayPal payment.");
  }

  const unit = payload.purchase_units?.[0];
  return {
    status: payload.status ?? "UNKNOWN",
    reference: unit?.custom_id ?? unit?.reference_id ?? null,
  };
}

export async function finalizePayPalOrder(reference: string, paypalOrderId: string) {
  const result = await capturePayPalOrder(paypalOrderId);
  if (result.reference !== reference) throw new Error("PayPal order reference does not match.");
  if (result.status !== "COMPLETED") throw new Error("PayPal has not completed this payment.");
  await markOrderPaid(reference, paypalOrderId);
  return { paid: true };
}

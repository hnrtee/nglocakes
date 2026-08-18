import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";
import { markOrderPaid } from "@/lib/orders.server";

function verifySignature(payload: string, header: string | null, secret: string): boolean {
  if (!header) return false;
  const parts = new Map(
    header.split(",").map((part) => {
      const [key, ...rest] = part.split("=");
      return [key?.trim() ?? "", rest.join("=")] as const;
    }),
  );
  const timestamp = parts.get("t");
  const signature = parts.get("v1");
  if (!timestamp || !signature) return false;

  const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const Route = createFileRoute("/api/public/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["STRIPE_WEBHOOK_SECRET"];
        if (!secret) return new Response("Not configured", { status: 503 });

        const payload = await request.text();
        if (!verifySignature(payload, request.headers.get("stripe-signature"), secret)) {
          return new Response("Invalid signature", { status: 401 });
        }

        const event = JSON.parse(payload) as {
          type?: string;
          data?: {
            object?: { id?: string; client_reference_id?: string; payment_status?: string };
          };
        };

        if (event.type === "checkout.session.completed") {
          const session = event.data?.object;
          const reference = session?.client_reference_id;
          if (reference && session?.payment_status === "paid") {
            await markOrderPaid(reference, session.id ?? null);
          }
        }

        return new Response("ok");
      },
    },
  },
});

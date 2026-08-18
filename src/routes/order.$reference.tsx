import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { trackOrders } from "@/lib/tracking.functions";
import { formatPrice } from "@/lib/format";
import { completePayPalPayment } from "@/lib/orders.functions";
import { useEffect } from "react";

const searchSchema = z.object({
  paid: z.coerce.boolean().optional(),
  cancelled: z.coerce.boolean().optional(),
  provider: z.enum(["paypal", "stripe"]).optional(),
  token: z.string().max(200).optional(),
});

export const Route = createFileRoute("/order/$reference")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Your order — nglocakes" },
      { name: "description", content: "The current status of your nglocakes order." },
      { property: "og:title", content: "Your order — nglocakes" },
      { property: "og:description", content: "The current status of your nglocakes order." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderStatusPage,
});

const STATUS_COPY: Record<string, string> = {
  pending: "Order received — we'll confirm shortly",
  confirmed: "Confirmed, on the baking list",
  baking: "In the oven",
  ready: "Ready for pickup or delivery",
  delivered: "Delivered — enjoy every crumb",
  cancelled: "Cancelled",
};

function OrderStatusPage() {
  const { reference } = Route.useParams();
  const { paid, cancelled, provider, token } = Route.useSearch();
  const lookup = useServerFn(trackOrders);
  const completePayPal = useServerFn(completePayPalPayment);

  const paypalCompletion = useMutation({
    mutationFn: () => completePayPal({ data: { reference, paypalOrderId: token ?? "" } }),
  });

  useEffect(() => {
    if (paid && provider === "paypal" && token && paypalCompletion.isIdle) {
      paypalCompletion.mutate();
    }
  }, [paid, provider, token, paypalCompletion]);

  const { data, isLoading } = useQuery({
    queryKey: ["order", reference],
    queryFn: () => lookup({ data: { query: reference } }),
    // Payment confirmation arrives by webhook moments after redirect.
    refetchInterval: (query) => (query.state.data?.orders[0]?.paid ? false : 4000),
  });

  const order = data?.orders[0];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-16">
        {paid && provider !== "paypal" && (
          <p className="rounded-sm border border-border bg-card p-4 text-sm">
            Thank you — we received your payment return and are confirming it now.
          </p>
        )}
        {paid && provider === "paypal" && paypalCompletion.isPending && (
          <p className="rounded-sm border border-border bg-card p-4 text-sm">
            Confirming your PayPal payment…
          </p>
        )}
        {paypalCompletion.isSuccess && (
          <p className="rounded-sm border border-primary/30 bg-primary/5 p-4 text-sm">
            Thank you — your PayPal payment is confirmed. The oven is on.
          </p>
        )}
        {paypalCompletion.isError && (
          <p
            role="alert"
            className="rounded-sm border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
          >
            We could not confirm the PayPal payment automatically. Your order is saved; please
            contact us with reference {reference}.
          </p>
        )}
        {cancelled && (
          <p className="rounded-sm border border-border bg-card p-4 text-sm">
            Payment was cancelled. Your order is still saved — reach out and we'll sort it with you.
          </p>
        )}

        <h1 className="mt-8 font-display text-4xl text-crust">Order {reference}</h1>

        {isLoading && <p className="mt-6 text-muted-foreground">Checking the order book…</p>}

        {!isLoading && !order && (
          <p className="mt-6 text-muted-foreground">
            We couldn't find that order number. Double-check it, or track from the home page.
          </p>
        )}

        {order && (
          <div className="mt-6 rounded-sm border border-border bg-card p-6">
            <p className="font-display text-xl text-crust">
              {STATUS_COPY[order.status] ?? order.status}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {order.paid ? "Paid in full" : "Payment pending"} ·{" "}
              {new Date(order.deliveryDate).toLocaleDateString("en-NG", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              {order.items.map((item, index) => (
                <li key={index}>
                  {item.quantity} × {item.cakeName}
                  {[item.size, item.flavour].filter(Boolean).length > 0 && (
                    <span className="text-muted-foreground">
                      {" "}
                      ({[item.size, item.flavour].filter(Boolean).join(" · ")})
                    </span>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-border pt-4 font-display text-lg">
              Total <span className="text-primary">{formatPrice(order.total)}</span>
            </p>
          </div>
        )}

        <Link
          to="/shop"
          className="mt-10 inline-flex rounded-sm border border-border px-6 py-3 text-sm hover:border-primary"
        >
          Back to the shop
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}

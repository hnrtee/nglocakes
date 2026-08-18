import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { createOrder, getPaymentMethods } from "@/lib/orders.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — nglocakes" },
      {
        name: "description",
        content: "Tell us who you are and when you need your cake, and we'll start baking.",
      },
      { property: "og:title", content: "Checkout — nglocakes" },
      {
        property: "og:description",
        content: "Tell us who you are and when you need your cake, and we'll start baking.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const submitOrder = useServerFn(createOrder);
  const getMethods = useServerFn(getPaymentMethods);
  const methodsQuery = useQuery({
    queryKey: ["payment-methods"],
    queryFn: () => getMethods(),
  });
  const [reference, setReference] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: submitOrder,
    onSuccess: (result) => {
      clear();
      if (result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
        return;
      }
      setReference(result.reference);
    },
    onError: (error: Error) => {
      toast.error(error.message || "We couldn't save your order. Please try again.");
    },
  });

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    mutation.mutate({
      data: {
        customerName: String(form.get("customerName") ?? ""),
        phone: String(form.get("phone") ?? ""),
        email: String(form.get("email") ?? ""),
        deliveryDate: String(form.get("deliveryDate") ?? ""),
        notes: String(form.get("notes") ?? ""),
        paymentMethod: String(form.get("paymentMethod") ?? "manual") as
          "stripe" | "paypal" | "manual",
        items: items.map((item) => ({
          slug: item.slug,
          size: item.size,
          flavour: item.flavour,
          quantity: item.quantity,
        })),
      },
    });
  }

  if (reference) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-20 text-center">
          <h1 className="font-display text-4xl text-crust">The oven is on</h1>
          <p className="mt-4 text-muted-foreground">
            Your order is in. Keep this reference handy — you can track it any time from the home
            page, and we'll call you on the number you gave us to confirm payment.
          </p>
          <p className="mt-8 font-display text-3xl tracking-[0.2em] text-primary">{reference}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              to="/order/$reference"
              params={{ reference }}
              className="inline-flex rounded-sm bg-primary px-6 py-3 text-sm text-primary-foreground hover:bg-primary/90"
            >
              Track this order
            </Link>
            <Link
              to="/shop"
              className="inline-flex rounded-sm border border-border px-6 py-3 text-sm hover:border-primary"
            >
              Back to the shop
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-14">
        <h1 className="font-display text-4xl text-crust">Checkout</h1>

        {items.length === 0 ? (
          <div className="mt-10 rounded-sm border border-border bg-card p-10 text-center">
            <p className="text-muted-foreground">Your basket is empty.</p>
            <Link
              to="/shop"
              className="mt-5 inline-flex rounded-sm bg-primary px-6 py-3 font-display text-primary-foreground hover:bg-primary/90"
            >
              Open the shop
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
            <form onSubmit={onSubmit} className="space-y-5">
              <div>
                <Label htmlFor="customerName">Your name</Label>
                <Input
                  id="customerName"
                  name="customerName"
                  required
                  minLength={2}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone number</Label>
                <Input id="phone" name="phone" type="tel" required minLength={7} className="mt-2" />
              </div>
              <div>
                <Label htmlFor="email">Email (optional)</Label>
                <Input id="email" name="email" type="email" className="mt-2" />
              </div>
              <div>
                <Label htmlFor="deliveryDate">When do you need it?</Label>
                <Input
                  id="deliveryDate"
                  name="deliveryDate"
                  type="date"
                  required
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Payment method</Label>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  {methodsQuery.data?.stripe && (
                    <label className="flex cursor-pointer items-center gap-3 rounded-sm border border-border bg-background px-4 py-3 text-sm text-foreground">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="stripe"
                        defaultChecked
                        className="accent-primary"
                      />
                      Card with Stripe
                    </label>
                  )}
                  {methodsQuery.data?.paypal && (
                    <label className="flex cursor-pointer items-center gap-3 rounded-sm border border-border bg-background px-4 py-3 text-sm text-foreground">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="paypal"
                        defaultChecked={!methodsQuery.data.stripe}
                        className="accent-primary"
                      />
                      PayPal
                    </label>
                  )}
                  {methodsQuery.data && !methodsQuery.data.stripe && !methodsQuery.data.paypal && (
                    <label className="flex cursor-pointer items-center gap-3 rounded-sm border border-border bg-background px-4 py-3 text-sm text-foreground sm:col-span-2">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="manual"
                        defaultChecked
                        className="accent-primary"
                      />
                      Place order now — payment instructions will be confirmed with you
                    </label>
                  )}
                </div>
              </div>
              <div>
                <Label htmlFor="notes">Anything we should know?</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  rows={4}
                  placeholder="Message on the cake, allergies, delivery address…"
                  className="mt-2"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full rounded-sm"
                disabled={mutation.isPending}
              >
                {mutation.isPending ? "Placing your order…" : "Place order"}
              </Button>
              <p className="text-xs text-muted-foreground">
                Available payment options are loaded securely from the server. Your order is saved
                before you leave for payment.
              </p>
            </form>

            <aside className="grain h-fit rounded-sm border border-border bg-card p-6">
              <h2 className="font-display text-xl text-crust">Your order</h2>
              <ul className="mt-5 space-y-4 text-sm">
                {items.map((item) => (
                  <li
                    key={`${item.slug}-${item.size}-${item.flavour}`}
                    className="flex justify-between gap-4"
                  >
                    <span>
                      {item.quantity} × {item.name}
                      <span className="block text-muted-foreground">
                        {[item.size, item.flavour].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <span className="whitespace-nowrap">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex justify-between border-t border-border pt-4 font-display text-lg">
                <span>Total</span>
                <span className="text-primary">{formatPrice(subtotal)}</span>
              </div>
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

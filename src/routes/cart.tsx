import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useCart } from "@/lib/cart";
import { cakeImage } from "@/lib/cake-images";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your basket — nglocakes" },
      {
        name: "description",
        content: "Review the cakes in your nglocakes basket before placing your order.",
      },
      { property: "og:title", content: "Your basket — nglocakes" },
      {
        property: "og:description",
        content: "Review the cakes in your nglocakes basket before placing your order.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { items, subtotal, setQuantity, removeItem } = useCart();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-14">
        <h1 className="font-display text-4xl text-crust">Your basket</h1>

        {items.length === 0 ? (
          <div className="mt-10 rounded-sm border border-border bg-card p-10 text-center">
            <p className="text-muted-foreground">Nothing in here yet.</p>
            <Link
              to="/shop"
              className="mt-5 inline-flex rounded-sm bg-primary px-6 py-3 font-display text-primary-foreground hover:bg-primary/90"
            >
              Open the shop
            </Link>
          </div>
        ) : (
          <>
            <ul className="mt-10 divide-y divide-border border-y border-border">
              {items.map((item, index) => (
                <li
                  key={`${item.slug}-${item.size}-${item.flavour}`}
                  className="flex gap-4 py-5"
                >
                  <img
                    src={cakeImage(item.imageKey)}
                    alt={item.name}
                    loading="lazy"
                    width={800}
                    height={800}
                    className="size-20 shrink-0 rounded-sm object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-display text-lg text-crust">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {[item.size, item.flavour].filter(Boolean).join(" · ") || "As baked"}
                    </p>
                    <div className="mt-3 flex items-center gap-4">
                      <div className="flex items-center rounded-sm border border-border">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => setQuantity(index, item.quantity - 1)}
                          className="px-3 py-1 hover:text-primary"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => setQuantity(index, item.quantity + 1)}
                          className="px-3 py-1 hover:text-primary"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="text-sm text-muted-foreground underline hover:text-destructive"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <p className="font-medium text-primary">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <p className="font-display text-2xl text-crust">
                Total <span className="text-primary">{formatPrice(subtotal)}</span>
              </p>
              <div className="flex gap-3">
                <Link
                  to="/shop"
                  className="inline-flex items-center rounded-sm border border-border px-5 py-3 text-sm hover:border-primary"
                >
                  Keep browsing
                </Link>
                <Button asChild size="lg" className="rounded-sm">
                  <Link to="/checkout">Continue to checkout</Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Search } from "lucide-react";
import { trackOrders } from "@/lib/tracking.functions";
import { formatPrice } from "@/lib/format";

const STATUS_COPY: Record<string, string> = {
  pending: "Order received — we'll confirm shortly",
  confirmed: "Confirmed, on the baking list",
  baking: "In the oven",
  ready: "Ready for pickup or delivery",
  delivered: "Delivered — enjoy every crumb",
  cancelled: "Cancelled",
};

function prettyDate(value: string) {
  return new Date(value).toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "long",
  });
}

export function OrderTracker() {
  const lookup = useServerFn(trackOrders);
  const [query, setQuery] = useState("");

  const mutation = useMutation({
    mutationFn: (value: string) => lookup({ data: { query: value } }),
  });

  const orders = mutation.data?.orders;

  return (
    <div className="w-full max-w-lg rounded-sm border border-cream/25 bg-crust/45 p-6 text-left backdrop-blur-md">
      <div className="flex flex-col items-center justify-center text-center my-auto h-48 mt-12">
        <h2 className="font-display text-xl text-cream">Already ordered? Track your cake</h2>
        <p className="mt-1 text-sm text-cream/70">
          Pop in your order number or the email you used and we'll tell you where it is.
        </p>

        <form
          className="mt-5 flex flex-col gap-3 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            const value = query.trim();
            if (value.length < 4) return;
            mutation.mutate(value);
          }}
        >
          <label className="sr-only" htmlFor="track-query">
            Order number or email
          </label>
          <input
            id="track-query"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={160}
            placeholder="5B9B6988 or you@email.com"
            className="flex-1 rounded-sm border border-cream/30 bg-cream/10 px-4 py-3 text-sm text-cream placeholder:text-cream/50 focus:border-cream/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            <Search className="size-4" aria-hidden />
            {mutation.isPending ? "Looking…" : "Track"}
          </button>
        </form>

        <div aria-live="polite" className="mt-4 space-y-3">
          {mutation.isError && (
            <p className="text-sm text-cream/80">
              We couldn't check that just now. Please try again in a moment.
            </p>
          )}

          {orders && orders.length === 0 && (
            <p className="text-sm text-cream/80">
              Nothing found for that. Double-check the order number, or try the email you ordered
              with.
            </p>
          )}

          {orders?.map((order) => (
            <div
              key={order.reference}
              className="rounded-sm border border-cream/20 bg-cream/10 p-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-display text-lg tracking-[0.15em] text-cream">
                  {order.reference}
                </p>
                <p className="text-sm text-cream/80">{formatPrice(order.total)}</p>
              </div>
              <p className="mt-2 text-sm text-cream">
                {STATUS_COPY[order.status] ?? order.status}
                {order.paid ? " · Paid" : " · Payment pending"}
              </p>
              <p className="mt-1 text-xs text-cream/70">
                For {prettyDate(order.deliveryDate)} · ordered {prettyDate(order.placedAt)}
              </p>
              <ul className="mt-3 space-y-1 text-xs text-cream/75">
                {order.items.map((item, index) => (
                  <li key={`${order.reference}-${index}`}>
                    {item.quantity} × {item.cakeName}
                    {[item.size, item.flavour].filter(Boolean).length > 0 &&
                      ` (${[item.size, item.flavour].filter(Boolean).join(" · ")})`}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

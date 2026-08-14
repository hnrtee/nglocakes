import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { cakesQueryOptions } from "@/lib/cakes";
import { cakeImage } from "@/lib/cake-images";
import { formatPrice } from "@/lib/format";

export const Route = createFileRoute("/shop/")({
  head: () => ({
    meta: [
      { title: "Shop cakes — nglocakes" },
      {
        name: "description",
        content:
          "Browse every nglocakes bake: vanilla, dark cocoa, red velvet, carrot walnut, celebration tiers and more. Order online for your delivery date.",
      },
      { property: "og:title", content: "Shop cakes — nglocakes" },
      {
        property: "og:description",
        content:
          "Browse every nglocakes bake and order online for your delivery date. Baked to order in small batches.",
      },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(cakesQueryOptions()),
  component: ShopPage,
});

function ShopPage() {
  const { data: cakes } = useSuspenseQuery(cakesQueryOptions());

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-14">
        <h1 className="font-display text-4xl text-crust sm:text-5xl">The cake table</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">
          Everything is baked to order. Pick your cake, choose a size and flavour, and tell us the
          day you need it.
        </p>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {cakes.map((cake) => (
            <Link
              key={cake.id}
              to="/shop/$slug"
              params={{ slug: cake.slug }}
              className="group relative block"
            >
              {/* Soft outer border for a hand-finished, layered look */}
              <div className="absolute -inset-1 -z-10 rounded-[4rem] border border-border opacity-40" />

              {/* Main card with generous rounding and warm depth */}
              <div className="relative overflow-hidden rounded-[3.5rem] border-[3px] border-cream bg-card p-3 shadow-[0_20px_50px_-12px_color-mix(in_oklab,var(--crust)_20%,transparent)] transition-all duration-500 group-hover:-translate-y-2 group-hover:shadow-[0_25px_60px_-12px_color-mix(in_oklab,var(--crust)_25%,transparent)]">
                {/* Image container */}
                <div className="relative aspect-square overflow-hidden rounded-[2.5rem] bg-muted">
                  <img
                    src={cakeImage(cake.image_key)}
                    alt={cake.name}
                    loading="lazy"
                    width={800}
                    height={800}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </div>

                {/* Content */}
                <div className="px-4 pb-6 pt-8 text-center">
                  {/* Decorative divider lines */}
                  <div className="mb-3 flex items-center justify-center">
                    <span className="h-px w-8 bg-primary" />
                    <span className="mx-2 text-xs font-medium uppercase tracking-[0.2em] text-primary">
                      Handmade
                    </span>
                    <span className="h-px w-8 bg-primary" />
                  </div>

                  <h2 className="font-display text-2xl text-crust">{cake.name}</h2>
                  <p className="mt-2 px-4 text-sm leading-relaxed text-muted-foreground">
                    {cake.tagline}
                  </p>

                  {/* Price and CTA with a dashed, label-like separator */}
                  <div className="mt-6 flex items-center justify-between border-t border-dashed border-border pt-6">
                    <span className="font-display text-xl text-primary">{formatPrice(cake.price)}</span>
                    <span className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-colors duration-300 group-hover:bg-primary/90">
                      Choose options
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

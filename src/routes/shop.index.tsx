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
              className="group block"
            >
              <div className="grain overflow-hidden rounded-sm border border-border bg-card">
                <img
                  src={cakeImage(cake.image_key)}
                  alt={cake.name}
                  loading="lazy"
                  width={800}
                  height={800}
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <h2 className="mt-4 font-display text-xl text-crust">{cake.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{cake.tagline}</p>
              <p className="mt-2 text-sm font-medium text-primary">{formatPrice(cake.price)}</p>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

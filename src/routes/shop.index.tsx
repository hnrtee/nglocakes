import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, CakeSlice, PackageOpen } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { cakesQueryOptions } from "@/lib/cakes";
import { cakeImage } from "@/lib/cake-images";
import { formatPrice } from "@/lib/format";

export const Route = createFileRoute("/shop/")({
  head: () => ({
    meta: [
      { title: "Shop cake loaves and taster boxes — nglocakes" },
      {
        name: "description",
        content:
          "Choose a freshly baked cake loaf or taste the whole nglocakes flavour collection in one box.",
      },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(cakesQueryOptions()),
  component: ShopPage,
});

function ShopPage() {
  const { data: products } = useSuspenseQuery(cakesQueryOptions());

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="border-b border-border bg-secondary/45 px-5 py-16 text-center sm:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-primary">
            From our kitchen
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl leading-tight text-crust sm:text-6xl">
            Two lovely ways to taste nglocakes
          </h1>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-muted-foreground">
            Start with the whole flavour table or settle into a generous loaf. Every order is mixed,
            baked and packed by hand.
          </p>
        </section>

        <section className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-14 lg:grid-cols-2 lg:py-20">
          {products.map((product) => {
            const isTaster = product.product_type === "taster_box";
            return (
              <Link
                key={product.id}
                to="/shop/$slug"
                params={{ slug: product.slug }}
                className="group relative overflow-hidden rounded-[2.5rem] border-[3px] border-cream bg-card p-3 shadow-[0_18px_45px_-18px_color-mix(in_oklab,var(--crust)_30%,transparent)] transition duration-500 hover:-translate-y-2"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.9rem] bg-muted">
                  <img
                    src={cakeImage(product.image_key)}
                    alt={product.name}
                    width={900}
                    height={675}
                    className="size-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-cream/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-crust backdrop-blur">
                    {isTaster ? (
                      <PackageOpen className="size-4" />
                    ) : (
                      <CakeSlice className="size-4" />
                    )}
                    {isTaster ? "Taste them all" : "Choose your flavour"}
                  </span>
                </div>
                <div className="px-4 pb-5 pt-7 sm:px-7 sm:pb-7">
                  <div className="flex items-start justify-between gap-5">
                    <div>
                      <h2 className="font-display text-3xl text-crust">{product.name}</h2>
                      <p className="mt-2 leading-relaxed text-muted-foreground">
                        {product.tagline}
                      </p>
                    </div>
                    <p className="shrink-0 font-display text-xl text-primary">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-dashed border-border pt-5">
                    <p className="text-sm text-muted-foreground">
                      {isTaster
                        ? `${product.flavours.length} flavours included`
                        : `${product.flavours.length} flavours available`}
                    </p>
                    <span className="inline-flex items-center gap-2 font-semibold text-primary">
                      Choose{" "}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </section>

        <section className="mx-auto mb-20 max-w-4xl px-5">
          <div className="rounded-[2.5rem] bg-crust px-7 py-10 text-center text-cream sm:px-12">
            <p className="text-xs uppercase tracking-[0.24em] text-cream/65">
              Made for your moment
            </p>
            <h2 className="mt-3 font-display text-3xl">Have a celebration cake in mind?</h2>
            <p className="mx-auto mt-3 max-w-xl text-cream/75">
              Custom cakes are the heart of our kitchen. Bring us the occasion, the colours and the
              feeling.
            </p>
            <Link
              to="/custom-order"
              className="mt-7 inline-flex rounded-full bg-cream px-6 py-3 text-sm font-semibold text-crust transition hover:-translate-y-0.5"
            >
              Design a custom cake
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

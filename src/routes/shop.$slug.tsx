import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { cakeQueryOptions } from "@/lib/cakes";
import { cakeImage } from "@/lib/cake-images";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/shop/$slug")({
  loader: async ({ context, params }) => {
    const cake = await context.queryClient.ensureQueryData(cakeQueryOptions(params.slug));
    if (!cake) throw notFound();
    return { cake };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Cake not found — nglocakes" }, { name: "robots", content: "noindex" }],
      };
    }
    const { cake } = loaderData;
    return {
      meta: [
        { title: `${cake.name} — nglocakes` },
        { name: "description", content: cake.tagline || cake.description.slice(0, 150) },
        { property: "og:title", content: `${cake.name} — nglocakes` },
        { property: "og:description", content: cake.tagline || cake.description.slice(0, 150) },
      ],
    };
  },
  component: CakePage,
});

function CakePage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(cakeQueryOptions(slug));
  const cake = data!;
  const { addItem } = useCart();
  const navigate = useNavigate();

  const isTasterBox = cake.product_type === "taster_box";
  const [size] = useState<string | null>(cake.sizes[0] ?? null);
  const [flavour, setFlavour] = useState<string | null>(
    isTasterBox ? null : (cake.flavours[0] ?? null),
  );
  const [quantity, setQuantity] = useState(1);
  const selectedImage = flavour ? (cake.flavour_images[flavour] ?? cake.image_key) : cake.image_key;

  function add(goToBasket: boolean) {
    addItem({
      slug: cake.slug,
      name: cake.name,
      imageKey: selectedImage,
      unitPrice: Number(cake.price),
      size,
      flavour,
      quantity,
    });
    if (goToBasket) {
      void navigate({ to: "/cart" });
    } else {
      toast.success(`${cake.name} added to your basket`);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-12">
        <Link to="/shop" className="text-sm text-muted-foreground hover:text-primary">
          ← Back to the cake table
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-2">
          <div className="relative">
            {/* Soft outer border for a hand-finished, layered look */}
            <div className="absolute -inset-1 -z-10 rounded-[2.5rem] sm:rounded-[4rem] border border-border opacity-40" />

            {/* Main image frame matching the product cards */}
            <div className="grain overflow-hidden rounded-[2rem] sm:rounded-[3.5rem] border-[2px] sm:border-[3px] border-cream bg-card p-1.5 sm:p-3">
              <div className="overflow-hidden rounded-[1.5rem] sm:rounded-[2.5rem] bg-muted">
                <img
                  src={cakeImage(selectedImage)}
                  alt={flavour ? `${flavour} ${cake.name}` : cake.name}
                  width={800}
                  height={800}
                  className="aspect-square w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div>
            <h1 className="font-display text-4xl text-crust">{cake.name}</h1>
            <p className="mt-2 text-muted-foreground">{cake.tagline}</p>
            <p className="mt-5 font-display text-2xl text-primary">{formatPrice(cake.price)}</p>
            <p className="mt-6 leading-relaxed text-foreground/90">{cake.description}</p>

            {size && (
              <div className="mt-8 rounded-2xl border border-border bg-card px-5 py-4">
                <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">Size</p>
                <p className="mt-1 font-medium text-crust">{size}</p>
              </div>
            )}

            {!isTasterBox && cake.flavours.length > 0 && (
              <fieldset className="mt-6">
                <legend className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
                  Flavour
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {cake.flavours.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFlavour(option)}
                      className={`rounded-sm border px-4 py-2 text-sm transition-colors ${
                        flavour === option
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card hover:border-primary"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {isTasterBox && cake.flavours.length > 0 && (
              <div className="mt-6">
                <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
                  Inside your box
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {cake.flavours.map((option) => (
                    <span
                      key={option}
                      className="rounded-full border border-border bg-card px-4 py-2 text-sm text-crust"
                    >
                      {option}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  Every listed flavour is included — there is nothing else to choose.
                </p>
              </div>
            )}

            <div className="mt-8 flex items-center gap-4">
              <span className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
                Quantity
              </span>
              <div className="flex items-center rounded-sm border border-border bg-card">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="px-3 py-2 hover:text-primary"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((value) => Math.min(50, value + 1))}
                  className="px-3 py-2 hover:text-primary"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" className="rounded-sm" onClick={() => add(false)}>
                Add to basket
              </Button>
              <Button size="lg" variant="outline" className="rounded-sm" onClick={() => add(true)}>
                Add and check out
              </Button>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

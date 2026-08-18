import { createFileRoute } from "@tanstack/react-router";
import heroCake from "@/assets/hero-cake.jpg";
import { OrderTracker } from "@/components/OrderTracker";
import { CustomOrderCTA } from "@/components/CustomOrderCTA";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "nglocakes — Home-baked cakes, made to order" },
      {
        name: "description",
        content:
          "Custom celebration cakes, cake loaves and tasting boxes, baked by hand in a warm kitchen.",
      },
      { property: "og:title", content: "nglocakes — Home-baked cakes, made to order" },
      {
        property: "og:description",
        content:
          "Custom celebration cakes, cake loaves and tasting boxes, baked by hand in a warm kitchen.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <img
        src={heroCake}
        alt="A tall home-baked layer cake with buttercream on a wooden farmhouse table"
        width={1920}
        height={1280}
        className="absolute inset-0 size-full object-cover"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-crust/70 via-crust/45 to-crust/85"
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-6 py-20 text-center">
        <p className="font-display text-sm tracking-[0.4em] text-cream/80 uppercase">
          Baked by hand
        </p>

        <h1 className="mt-6 font-display text-5xl leading-[0.95] text-cream sm:text-7xl md:text-8xl">
          nglocakes
        </h1>

        <div className="mt-7 h-px w-24 bg-cream/40" aria-hidden />

        <p className="mt-7 max-w-xl text-base leading-relaxed text-cream/85 sm:text-lg">
          Custom cakes made around your stories, with comforting loaves and a tasting box for
          finding the flavour you love. Everything begins by hand in our warm kitchen.
        </p>

        <p className="mt-6 text-xs tracking-[0.2em] text-cream/60 uppercase">
          Custom cakes · Taster boxes · Cake loaves
        </p>

        <div className="mt-10 grid w-full max-w-4xl gap-5 lg:grid-cols-2">
          <div className="w-full">
            <CustomOrderCTA />
          </div>

          <div className="flex w-full items-center justify-center">
            <OrderTracker />
          </div>
        </div>
      </div>
    </main>
  );
}

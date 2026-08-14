import { createFileRoute, Link } from "@tanstack/react-router";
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
          "Small-batch cakes baked by hand in a warm kitchen. Browse the nglocakes shop and order your cake for any occasion.",
      },
      { property: "og:title", content: "nglocakes — Home-baked cakes, made to order" },
      {
        property: "og:description",
        content:
          "Small-batch cakes baked by hand in a warm kitchen. Browse the nglocakes shop and order your cake for any occasion.",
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

      <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-20 text-center">
        <p className="font-display text-sm tracking-[0.4em] text-cream/80 uppercase">
          Baked by hand
        </p>

        <h1 className="mt-6 font-display text-5xl leading-[0.95] text-cream sm:text-7xl md:text-8xl">
          nglocakes
        </h1>

        <div className="mt-7 h-px w-24 bg-cream/40" aria-hidden />

        <p className="mt-7 max-w-xl text-base leading-relaxed text-cream/85 sm:text-lg">
          Flour on the counter, butter softening by the window, one cake at a time. No shortcuts, no
          factory edges — just the kind of cake someone bakes because they love you.
        </p>

        <Link
          to="/shop"
          className="mt-11 inline-flex items-center gap-3 rounded-sm bg-primary px-9 py-4 font-display text-lg text-primary-foreground shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-primary/90"
        >
          Open the shop
          <span aria-hidden>→</span>
        </Link>

        <p className="mt-6 text-xs tracking-[0.2em] text-cream/60 uppercase">
          Order today · Baked fresh for your date
        </p>

        <div className="mt-12 flex w-full justify-center">
          <OrderTracker />
        </div>

        <div className="mt-12 w-full max-w-md">
          <CustomOrderCTA />
        </div>
      </div>
    </main>
  );
}


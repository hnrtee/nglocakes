import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

export function CustomOrderCTA({
  variant = "card",
  className = "",
}: {
  variant?: "card" | "inline";
  className?: string;
}) {
  const body = (
    <>
      <div className="mb-3 flex items-center justify-center">
        <span className="h-px w-8 bg-primary" />
        <Sparkles className="mx-3 h-4 w-4 text-primary" />
        <span className="h-px w-8 bg-primary" />
      </div>
      <h3 className="font-display text-2xl text-crust">Dreaming of something special?</h3>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        We love custom bakes — birthday tiers, wedding cakes, dietary swaps, or a flavour you
        can&apos;t stop thinking about. Tell us what you have in mind and we&apos;ll make it happen.
      </p>
    </>
  );

  const customCta = (
    <Link
      to="/custom-order"
      className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:bg-primary/90"
    >
      Request a custom cake
      <span aria-hidden>→</span>
    </Link>
  );

  const shopCta = (
    <Link
      to="/shop"
      className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
    >
      Open the shop
    </Link>
  );

  if (variant === "inline") {
    return (
      <div className={className}>
        {body}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {customCta}
          {shopCta}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <div className="absolute -inset-1 -z-10 rounded-[4rem] border border-border opacity-40" />
      <div className="rounded-[3.5rem] border-[3px] border-cream bg-card p-10 text-center shadow-[0_20px_50px_-12px_color-mix(in_oklab,var(--crust)_20%,transparent)]">
        {body}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {customCta}
          {shopCta}
        </div>
      </div>
    </div>
  );
}

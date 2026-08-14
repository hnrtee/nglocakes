import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CustomOrderCTA } from "@/components/CustomOrderCTA";
import { cakesQueryOptions } from "@/lib/cakes";
import { cakeImage } from "@/lib/cake-images";
import { formatPrice } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

const PER_PAGE = 6;
const SORTS = ["featured", "price-asc", "price-desc", "name"] as const;

type ShopSearch = {
  q?: string;
  flavour?: string;
  sort?: string;
  page?: number;
};

export const Route = createFileRoute("/shop/")({
  validateSearch: (search: Record<string, unknown>): ShopSearch => ({
    q: typeof search["q"] === "string" ? search["q"] : "",
    flavour: typeof search["flavour"] === "string" ? search["flavour"] : "all",
    sort: SORTS.includes(search["sort"] as (typeof SORTS)[number])
      ? (search["sort"] as string)
      : "featured",
    page: Number(search["page"]) > 0 ? Math.floor(Number(search["page"])) : 1,
  }),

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
  errorComponent: ({ error }) => (
    <div role="alert" className="p-10 text-center text-muted-foreground">
      {error.message}
    </div>
  ),
  notFoundComponent: () => <div className="p-10 text-center">No cakes found.</div>,
});

function ShopPage() {
  const { data: cakes } = useSuspenseQuery(cakesQueryOptions());
  const search = Route.useSearch();
  const q = search.q ?? "";
  const flavour = search.flavour ?? "all";
  const sort = search.sort ?? "featured";
  const page = search.page ?? 1;

  const navigate = useNavigate({ from: "/shop/" });

  const setSearch = (patch: Partial<ShopSearch>) =>
    navigate({ search: (prev) => ({ ...prev, page: 1, ...patch }) });

  const flavours = Array.from(
    new Set(cakes.flatMap((c) => c.flavours ?? [])),
  ).sort((a, b) => a.localeCompare(b));

  const needle = q.trim().toLowerCase().slice(0, 100);
  let filtered = cakes.filter((cake) => {
    const matchesQuery =
      !needle ||
      [cake.name, cake.tagline, cake.description, ...(cake.flavours ?? [])]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    const matchesFlavour = flavour === "all" || (cake.flavours ?? []).includes(flavour);
    return matchesQuery && matchesFlavour;
  });

  filtered = [...filtered].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "name") return a.name.localeCompare(b.name);
    return a.display_order - b.display_order;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const visible = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-14">
        <h1 className="font-display text-4xl text-crust sm:text-5xl">The cake table</h1>
        <p className="mt-4 max-w-xl text-muted-foreground">
          Everything is baked to order. Pick your cake, choose a size and flavour, and tell us the
          day you need it.
        </p>

        {/* Search + sort */}
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={q}
              onChange={(e) => setSearch({ q: e.target.value })}
              placeholder="Search cakes, flavours, occasions…"
              aria-label="Search cakes"
              className="h-12 rounded-full border-border bg-card pl-11"
            />
          </div>
          <label className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="whitespace-nowrap">Sort by</span>
            <select
              value={sort}
              onChange={(e) => setSearch({ sort: e.target.value })}
              className="h-12 rounded-full border border-border bg-card px-4 text-sm text-foreground"
            >
              <option value="featured">Our order</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
        </div>

        {/* Flavour filter chips */}
        {flavours.length > 0 && (
          <div className="mt-5 flex flex-nowrap gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0 scrollbar-hide">
            {["all", ...flavours].map((f) => {
              const active = f === flavour;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSearch({ flavour: f })}
                  aria-pressed={active}
                  className={
                    "shrink-0 rounded-full border px-4 py-2 text-sm transition-colors " +
                    (active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary hover:text-primary")
                  }
                >
                  {f === "all" ? "All flavours" : f}
                </button>
              );
            })}
          </div>
        )}

        <p className="mt-6 text-sm text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? "cake" : "cakes"} on the table
        </p>

        {visible.length === 0 ? (
          <div className="mt-14 rounded-[3rem] border border-dashed border-border bg-card px-8 py-16 text-center">
            <h2 className="font-display text-2xl text-crust">Nothing matches that yet</h2>
            <p className="mx-auto mt-3 max-w-sm text-sm text-muted-foreground">
              Try another flavour or clear your search — we bake custom orders too.
            </p>
            <button
              type="button"
              onClick={() => setSearch({ q: "", flavour: "all" })}
              className="mt-6 rounded-full bg-primary px-6 py-2 text-sm font-medium text-primary-foreground"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-10 lg:grid-cols-3">
            {visible.map((cake) => (
              <Link
                key={cake.id}
                to="/shop/$slug"
                params={{ slug: cake.slug }}
                className="group relative block"
              >
                {/* Soft outer border for a hand-finished, layered look */}
                <div className="absolute -inset-1 -z-10 rounded-[2rem] sm:rounded-[4rem] border border-border opacity-40" />

                {/* Main card with generous rounding and warm depth */}
                <div className="relative overflow-hidden rounded-[1.5rem] sm:rounded-[3.5rem] border-[2px] sm:border-[3px] border-cream bg-card p-1.5 sm:p-3 shadow-[0_12px_30px_-8px_color-mix(in_oklab,var(--crust)_20%,transparent)] transition-all duration-500 group-hover:-translate-y-2 group-hover:shadow-[0_25px_60px_-12px_color-mix(in_oklab,var(--crust)_25%,transparent)]">
                  {/* Image container */}
                  <div className="relative aspect-square overflow-hidden rounded-[1rem] sm:rounded-[2.5rem] bg-muted">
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
                  <div className="px-2 pb-3 pt-3 sm:px-4 sm:pb-6 sm:pt-8 text-center">
                    {/* Decorative divider lines */}
                    <div className="mb-2 sm:mb-3 flex items-center justify-center">
                      <span className="h-px w-5 sm:w-8 bg-primary" />
                      <span className="mx-1.5 sm:mx-2 text-[10px] sm:text-xs font-medium uppercase tracking-[0.15em] sm:tracking-[0.2em] text-primary">
                        Handmade
                      </span>
                      <span className="h-px w-5 sm:w-8 bg-primary" />
                    </div>

                    <h2 className="font-display text-base sm:text-2xl text-crust">{cake.name}</h2>
                    <p className="mt-1 sm:mt-2 px-1 sm:px-4 text-xs sm:text-sm leading-relaxed text-muted-foreground line-clamp-2 sm:line-clamp-none">
                      {cake.tagline}
                    </p>

                    {/* Price and CTA with a dashed, label-like separator */}
                    <div className="mt-3 sm:mt-6 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-0 border-t border-dashed border-border pt-3 sm:pt-6">
                      <span className="font-display text-base sm:text-xl text-primary">
                        {formatPrice(cake.price)}
                      </span>
                      <span className="rounded-full bg-primary px-3 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-colors duration-300 group-hover:bg-primary/90">
                        Choose
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-14 flex items-center justify-center gap-2"
          >
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => navigate({ search: (prev) => ({ ...prev, page: safePage - 1 }) })}
              className="rounded-full border border-border bg-card px-5 py-2 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-40 disabled:hover:border-border disabled:hover:text-muted-foreground"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                aria-current={n === safePage ? "page" : undefined}
                onClick={() => navigate({ search: (prev) => ({ ...prev, page: n }) })}
                className={
                  "h-10 w-10 rounded-full border text-sm transition-colors " +
                  (n === safePage
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary hover:text-primary")
                }
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => navigate({ search: (prev) => ({ ...prev, page: safePage + 1 }) })}
              className="rounded-full border border-border bg-card px-5 py-2 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-40 disabled:hover:border-border disabled:hover:text-muted-foreground"
            >
              Next
            </button>
          </nav>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

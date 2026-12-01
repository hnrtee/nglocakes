import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  LayoutDashboard,
  Download,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  getAdminSession,
  listCustomOrders,
  listOrders,
  listProducts,
  loginAdmin,
  logoutAdmin,
  exportLegacySupabaseData,
  type AdminCake,
  type AdminCustomOrder,
  type AdminOrder,
} from "@/lib/admin";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin dashboard — nglocakes" },
      { name: "description", content: "Manage cakes, stock and active orders." },
    ],
  }),
  component: AdminLayout,
});

const navItems = [
  { label: "Overview", to: "/admin", icon: LayoutDashboard },
  { label: "Products", to: "/admin/products", icon: Package },
  { label: "Orders", to: "/admin/orders", icon: ShoppingBag },
  { label: "Custom requests", to: "/admin/custom-orders", icon: Sparkles },
];

function AdminLayout() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const sessionQuery = useQuery({
    queryKey: ["admin-session"],
    queryFn: () => getAdminSession({ data: {} }),
  });

  const authenticated = Boolean(sessionQuery.data?.authenticated);
  const role = sessionQuery.data?.role ?? null;
  const ownerAccess = role === "owner";
  const usernameLabel = sessionQuery.data?.username ?? "admin";

  const login = useMutation({
    mutationFn: (values: { username: string; password: string }) => loginAdmin({ data: values }),
    onSuccess: () => {
      toast.success("Signed in successfully.");
      sessionQuery.refetch();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Invalid username or password.");
    },
  });

  const logout = useMutation({
    mutationFn: () => logoutAdmin({ data: {} }),
    onSuccess: () => {
      toast.success("Signed out.");
      sessionQuery.refetch();
    },
  });

  const productsQuery = useQuery({
    queryKey: ["admin-products"],
    enabled: authenticated,
    queryFn: () => listProducts({ data: {} }),
  });

  const ordersQuery = useQuery({
    queryKey: ["admin-orders"],
    enabled: authenticated,
    queryFn: () => listOrders({ data: {} }),
  });

  const customOrdersQuery = useQuery({
    queryKey: ["admin-custom-orders"],
    enabled: authenticated,
    queryFn: () => listCustomOrders({ data: {} }),
  });

  const signOut = () => logout.mutate();

  const exportLegacy = useMutation({
    mutationFn: () => exportLegacySupabaseData({ data: {} }),
    onSuccess: (data) => {
      const blob = new Blob([data.payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `nglocakes-supabase-export-${data.exportedAt.slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Legacy data export downloaded.");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-5 py-16">
        <div className="w-full max-w-xl rounded-2xl border border-border bg-card p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Staff area</p>
              <h1 className="font-display text-3xl text-crust">Admin access</h1>
            </div>
          </div>

          <p className="mb-6 text-sm text-muted-foreground">
            Sign in to manage the product catalogue, active orders, and custom cake requests.
          </p>

          <div className="space-y-4">
            <div>
              <Label htmlFor="admin-username">Username</Label>
              <Input
                id="admin-username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="owner or staff"
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                className="mt-2"
              />
            </div>
            <Button
              className="w-full"
              disabled={login.isPending}
              onClick={() => login.mutate({ username, password })}
            >
              {login.isPending ? "Signing in…" : "Open dashboard"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-[1600px]">
        <div className="border-b border-border bg-card px-4 py-3 md:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShieldCheck className="size-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Admin
                </p>
                <h2 className="font-display text-xl text-crust">nglocakes</h2>
              </div>
            </div>

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Open admin menu">
                  <Menu className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[82vw] max-w-sm p-0">
                <SheetHeader className="border-b border-border p-4 text-left">
                  <SheetTitle>Admin menu</SheetTitle>
                </SheetHeader>
                <div className="space-y-2 p-4">
                  {navItems.map(({ label, to, icon: Icon }) => {
                    const active = location.pathname === to;
                    return (
                      <Link
                        key={to}
                        to={to}
                        onClick={() => setMobileOpen(false)}
                        className={[
                          "flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
                          active
                            ? "border-primary/40 bg-primary/8 text-primary"
                            : "border-transparent text-muted-foreground hover:border-border hover:bg-accent hover:text-foreground",
                        ].join(" ")}
                      >
                        <Icon className="size-4" />
                        {label}
                      </Link>
                    );
                  })}
                </div>
                <div className="border-t border-border p-4">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setMobileOpen(false);
                      signOut();
                    }}
                    disabled={logout.isPending}
                  >
                    <LogOut className="mr-2 size-4" />
                    Sign out
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <aside className="hidden w-72 shrink-0 border-r border-border bg-card md:flex md:flex-col">
          <div className="border-b border-border p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Operations
                </p>
                <h2 className="font-display text-2xl text-crust">nglocakes</h2>
              </div>
            </div>
          </div>

          <nav className="flex-1 space-y-2 p-4">
            {navItems.map(({ label, to, icon: Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={[
                    "flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "border-primary/40 bg-primary/8 text-primary"
                      : "border-transparent text-muted-foreground hover:border-border hover:bg-accent hover:text-foreground",
                  ].join(" ")}
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-border p-4">
            <div className="mb-3 flex items-center gap-3 rounded-xl bg-background p-2.5">
              <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <UserRound className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{usernameLabel}</p>
                <p className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                  {role}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={signOut}
              disabled={logout.isPending}
            >
              <LogOut className="mr-2 size-4" />
              Sign out
            </Button>
          </div>
        </aside>

        <div className="flex-1">
          <header className="border-b border-border bg-card/80 px-5 py-4 backdrop-blur-sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Workspace
                </p>
                <h1 className="font-display text-3xl text-crust">
                  {location.pathname === "/admin"
                    ? "Overview"
                    : location.pathname.replace("/admin/", "").replace(/-/g, " ")}
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-border px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  {role}
                </span>
              </div>
            </div>
          </header>

          <main className="p-5 lg:p-8">
            {location.pathname === "/admin" ? (
              <OverviewPage
                products={productsQuery.data ?? []}
                orders={ordersQuery.data ?? []}
                customOrders={customOrdersQuery.data ?? []}
                ownerAccess={ownerAccess}
                onExport={() => exportLegacy.mutate()}
                exportPending={exportLegacy.isPending}
              />
            ) : (
              <Outlet />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function OverviewPage({
  products,
  orders,
  customOrders,
  ownerAccess,
  onExport,
  exportPending,
}: {
  products: AdminCake[];
  orders: AdminOrder[];
  customOrders: AdminCustomOrder[];
  ownerAccess: boolean;
  onExport: () => void;
  exportPending: boolean;
}) {
  const cards = [
    { label: "Products", value: products.length, accent: "bg-primary/8 text-primary" },
    { label: "Orders", value: orders.length, accent: "bg-amber-500/10 text-amber-600" },
    {
      label: "Custom requests",
      value: customOrders.length,
      accent: "bg-emerald-500/10 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div
              className={`mb-3 flex size-10 items-center justify-center rounded-xl ${card.accent}`}
            >
              <Package className="size-4" />
            </div>
            <p className="text-sm text-muted-foreground">{card.label}</p>
            <p className="mt-3 font-display text-4xl text-crust">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 font-display text-2xl text-crust">Quick actions</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              to="/admin/products"
              className="rounded-xl border border-border bg-background p-4 transition hover:border-primary/40 hover:bg-primary/5"
            >
              <p className="font-medium text-foreground">Manage products</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Update cakes, pricing, imagery and availability.
              </p>
            </Link>
            {ownerAccess && (
              <button
                type="button"
                onClick={onExport}
                disabled={exportPending}
                className="rounded-xl border border-border bg-background p-4 text-left transition hover:border-primary/40 hover:bg-primary/5 disabled:opacity-60"
              >
                <p className="flex items-center gap-2 font-medium text-foreground">
                  <Download className="size-4" />
                  {exportPending ? "Preparing export…" : "Export legacy data"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Download old Supabase data before retiring that project.
                </p>
              </button>
            )}
            <Link
              to="/admin/orders"
              className="rounded-xl border border-border bg-background p-4 transition hover:border-primary/40 hover:bg-primary/5"
            >
              <p className="font-medium text-foreground">Process orders</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Track fulfilment and update order status.
              </p>
            </Link>
            <Link
              to="/admin/custom-orders"
              className="rounded-xl border border-border bg-background p-4 transition hover:border-primary/40 hover:bg-primary/5"
            >
              <p className="font-medium text-foreground">Custom cakes</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Review and respond to bespoke requests.
              </p>
            </Link>
            <div className="rounded-xl border border-dashed border-border bg-background p-4">
              <p className="font-medium text-foreground">Access level</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {ownerAccess ? "Owner access enabled" : "Staff access enabled"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 font-display text-2xl text-crust">Operations</h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li>• Keep product images and pricing current.</li>
            <li>• Confirm new custom order requests quickly.</li>
            <li>• Update order status as cakes move through production.</li>
            <li>• Export orders for follow-up and reconciliation.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

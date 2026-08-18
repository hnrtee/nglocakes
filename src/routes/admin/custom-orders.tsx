import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, ChevronDown, Mail, Phone, Sparkles, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { listCustomOrders } from "@/lib/admin";

export const Route = createFileRoute("/admin/custom-orders")({ component: CustomOrdersPage });

type CustomRequest = {
  reference: string;
  customer_name: string;
  phone: string;
  email: string | null;
  occasion: string | null;
  description: string;
  budget: string | null;
  delivery_date: string | null;
  created_at: string;
  status?: string;
  details?: unknown;
};

function CustomOrdersPage() {
  const customOrdersQuery = useQuery({
    queryKey: ["admin-custom-orders"],
    queryFn: () => listCustomOrders({ data: {} }),
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Bespoke</p>
        <h2 className="font-display text-3xl text-crust">Custom requests</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Select a request to see its complete cake brief and inspiration.
        </p>
      </div>

      {customOrdersQuery.isLoading && (
        <div className="rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">
          Loading custom requests…
        </div>
      )}

      {customOrdersQuery.data?.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
          No custom requests yet.
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        {customOrdersQuery.data?.map((order) => (
          <CustomRequestCard key={order.reference} order={order as CustomRequest} />
        ))}
      </div>
    </div>
  );
}

function CustomRequestCard({ order }: { order: CustomRequest }) {
  const details =
    order.details && typeof order.details === "object"
      ? (order.details as Record<string, unknown>)
      : null;
  const eventDate = order.delivery_date
    ? new Date(`${order.delivery_date}T00:00:00`).toLocaleDateString()
    : "No date";

  return (
    <Collapsible className="group/card self-start rounded-2xl border border-border bg-card shadow-sm transition-shadow data-[state=open]:shadow-md">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 shrink-0 text-primary" />
              <p className="truncate font-display text-xl text-crust">{order.reference}</p>
            </div>
            <p className="mt-2 truncate font-medium text-foreground">{order.customer_name}</p>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              {order.occasion || "Custom cake"} · {eventDate}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-border px-2 py-1 text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
            {order.status ?? "pending"}
          </span>
        </div>

        <CollapsibleTrigger asChild>
          <Button variant="outline" className="group mt-5 w-full justify-between rounded-xl">
            <span>View full request</span>
            <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" />
          </Button>
        </CollapsibleTrigger>
      </div>

      <CollapsibleContent>
        <div className="border-t border-border px-5 pb-5 pt-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <SummaryItem icon={UserRound} label="Customer" value={order.customer_name} />
            <SummaryItem icon={Phone} label="Phone" value={order.phone || "—"} />
            <SummaryItem icon={Mail} label="Email" value={order.email ?? "—"} />
            <SummaryItem icon={CalendarDays} label="Event date" value={eventDate} />
          </div>

          <div className="mt-4 rounded-xl bg-muted/50 p-4">
            <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
              Dream cake description
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
              {order.description}
            </p>
          </div>

          {details && (
            <div className="mt-4 grid gap-3 rounded-xl border border-border p-4 text-sm sm:grid-cols-2">
              {Object.entries(details)
                .filter(
                  ([key, value]) =>
                    key !== "inspirationImage" && value !== "" && value !== undefined,
                )
                .map(([key, value]) => (
                  <div key={key} className="min-w-0">
                    <p className="text-xs capitalize text-muted-foreground">
                      {formatDetailLabel(key)}
                    </p>
                    <p className="mt-1 break-words text-foreground">{formatDetailValue(value)}</p>
                  </div>
                ))}
              {typeof details["inspirationImage"] === "string" &&
                details["inspirationImage"].startsWith("data:image/") && (
                  <div className="sm:col-span-2">
                    <p className="mb-2 text-xs text-muted-foreground">Inspiration image</p>
                    <img
                      src={details["inspirationImage"]}
                      alt="Customer cake inspiration"
                      className="max-h-80 w-full rounded-xl bg-muted object-contain"
                    />
                  </div>
                )}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
            {order.budget && <span>Budget: {order.budget}</span>}
            <span>Submitted: {new Date(order.created_at).toLocaleString()}</span>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

function SummaryItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof UserRound;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border p-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </div>
      <p className="mt-1 break-words text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}

function formatDetailLabel(key: string) {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (value) => value.toUpperCase());
}

function formatDetailValue(value: unknown) {
  if (Array.isArray(value)) return value.length ? value.join(", ") : "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value).replaceAll("-", " ");
}

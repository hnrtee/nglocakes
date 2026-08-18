import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type AdminOrder, getAdminSession, listOrders, updateOrderStatusAction } from "@/lib/admin";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/orders")({
  component: OrdersPage,
});

function OrdersPage() {
  const sessionQuery = useQuery({
    queryKey: ["admin-session"],
    queryFn: () => getAdminSession({ data: {} }),
  });
  const ownerAccess = sessionQuery.data?.role === "owner";

  const ordersQuery = useQuery({
    queryKey: ["admin-orders"],
    enabled: sessionQuery.data?.authenticated === true,
    queryFn: () => listOrders({ data: {} }),
  });

  const updateStatus = useServerFn(updateOrderStatusAction);

  if (ordersQuery.isLoading || sessionQuery.isLoading) {
    return <div className="text-sm text-muted-foreground">Loading orders…</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Fulfilment</p>
        <h2 className="font-display text-3xl text-crust">Orders</h2>
      </div>

      {!ordersQuery.data || ordersQuery.data.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          No orders have been placed yet.
        </div>
      ) : (
        <div className="space-y-4">
          {ordersQuery.data.map((order) => (
            <OrderCard
              key={order.reference}
              order={order}
              ownerAccess={ownerAccess}
              updateStatus={updateStatus}
              refetch={ordersQuery.refetch}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderCard({
  order,
  ownerAccess,
  updateStatus,
  refetch,
}: {
  order: AdminOrder;
  ownerAccess: boolean;
  updateStatus: (input: {
    data: { token?: string; reference: string; status: string };
  }) => Promise<unknown>;
  refetch: () => Promise<unknown>;
}) {
  const [status, setStatus] = useState(order.status ?? "pending");

  useEffect(() => {
    setStatus(order.status ?? "pending");
  }, [order.status]);

  const handleUpdate = async () => {
    try {
      if (!ownerAccess) {
        toast.error("Owner access required to update order status.");
        return;
      }

      await updateStatus({
        data: {
          token: "",
          reference: order.reference,
          status,
        },
      });

      toast.success(`Order ${order.reference} updated.`);
      await refetch();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unable to update order.";
      toast.error(message);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <PackageCheck className="size-4 text-primary" />
            <p className="font-display text-2xl text-crust">{order.reference}</p>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {order.customer_name} · {order.phone}
          </p>
        </div>
        <span className="rounded-full border border-border px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {order.payment_status}
        </span>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div>
          <p className="text-sm text-muted-foreground">Delivery date</p>
          <p className="mt-1 text-sm font-medium text-foreground">
            {new Date(order.delivery_date).toLocaleDateString()}
          </p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Total</p>
          <p className="mt-1 text-sm font-medium text-foreground">
            ₦{Number(order.total).toLocaleString()}
          </p>
        </div>
      </div>

      <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
        {order.items?.map((item) => (
          <li key={`${order.reference}-${item.cake_name}-${item.size ?? "-"}`}>
            {item.quantity} × {item.cake_name} {item.size ? `(${item.size})` : ""}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none"
        >
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="baking">Baking</option>
          <option value="ready">Ready</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <Button onClick={handleUpdate} disabled={!ownerAccess}>
          Update status
        </Button>
      </div>
    </div>
  );
}

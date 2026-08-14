import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { placeOrder } from "./orders.server";


const orderSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().trim().max(1000).optional(),
  items: z
    .array(
      z.object({
        slug: z.string().trim().min(1).max(120),
        size: z.string().trim().max(60).nullable().optional(),
        flavour: z.string().trim().max(60).nullable().optional(),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1)
    .max(30),
});

export const createOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => orderSchema.parse(data))
  .handler(async ({ data }) => {
    const origin = new URL(getRequest().url).origin;
    return placeOrder({
      origin,
      customerName: data.customerName,

      phone: data.phone,
      email: data.email ? data.email : undefined,
      deliveryDate: data.deliveryDate,
      notes: data.notes,
      items: data.items,
    });
  });

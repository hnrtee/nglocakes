import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { placeOrder } from "./orders.server";
import { paypalConfigured } from "./paypal.server";
import { stripeConfigured } from "./stripe.server";
import { finalizePayPalOrder } from "./paypal.server";

const orderSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().trim().max(1000).optional(),
  paymentMethod: z.enum(["stripe", "paypal", "manual"]).optional().default("manual"),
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
      paymentMethod: data.paymentMethod,
      items: data.items,
    });
  });

export const getPaymentMethods = createServerFn({ method: "GET" }).handler(async () => ({
  stripe: stripeConfigured(),
  paypal: paypalConfigured(),
}));

const paypalCompletionSchema = z.object({
  reference: z.string().trim().min(4).max(80),
  paypalOrderId: z.string().trim().min(4).max(160),
});

export const completePayPalPayment = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => paypalCompletionSchema.parse(data))
  .handler(async ({ data }) => finalizePayPalOrder(data.reference, data.paypalOrderId));

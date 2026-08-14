import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { submitCustomOrder } from "./custom-orders.server";

const customOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  occasion: z.string().trim().max(80).optional().or(z.literal("")),
  description: z.string().trim().min(10).max(2000),
  budget: z.string().trim().max(40).optional().or(z.literal("")),
  deliveryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
});

export const createCustomOrder = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => customOrderSchema.parse(data))
  .handler(async ({ data }) => {
    return submitCustomOrder({
      customerName: data.customerName,
      phone: data.phone,
      email: data.email ? data.email : undefined,
      occasion: data.occasion ? data.occasion : undefined,
      description: data.description,
      budget: data.budget ? data.budget : undefined,
      deliveryDate: data.deliveryDate ? data.deliveryDate : undefined,
    });
  });

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { submitCustomOrder } from "./custom-orders.server";

const customOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30),
  email: z.string().trim().email().max(160),
  occasion: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(2000),
  budget: z.string().trim().max(80),
  deliveryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .min(1),
  details: z.object({
    city: z.string().trim().max(100),
    stateProvince: z.string().trim().max(100),
    postalCode: z.string().trim().max(30),
    guestCount: z.string().trim().min(1).max(40),
    venueAddress: z.string().trim().min(5).max(400),
    deliveryTime: z.string().trim().max(40),
    fulfilment: z.enum(["pickup", "delivery"]),
    eventStyle: z.enum(["modern", "traditional", "garden-outdoor", "other"]),
    otherStyle: z.string().trim().max(300),
    cakeCovering: z.enum(["swiss-meringue-buttercream", "ganache", "fondant"]),
    cakeTier: z.enum(["1", "2", "3", "4"]),
    cakeFlavours: z.array(z.string().trim().min(1).max(60)).min(1).max(10),
    fillings: z.array(z.string().trim().min(1).max(60)).max(6),
    designAddOns: z.array(z.string().trim().min(1).max(100)).max(12),
    cakeCategory: z.enum(["custom-design", "theme-cake", "wedding-custom"]),
    matchingCupcakes: z.enum(["none", "6", "12", "24", "40"]),
    inspirationImage: z
      .string()
      .max(2_800_000)
      .refine(
        (value) => !value || /^data:image\/(jpeg|png|webp);base64,/.test(value),
        "Use a JPG, PNG, or WebP image",
      )
      .or(z.literal("")),
    policiesAccepted: z.literal(true),
  }),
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
      details: data.details,
    });
  });

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { findOrders } from "./tracking.server";

const trackSchema = z.object({
  query: z.string().trim().min(4).max(160),
});

export const trackOrders = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => trackSchema.parse(data))
  .handler(async ({ data }) => {
    return { orders: await findOrders(data.query) };
  });

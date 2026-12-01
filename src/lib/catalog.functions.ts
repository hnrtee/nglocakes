import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getFallbackCakes, getFallbackCustomGallery } from "@/lib/local-store";

export const getCatalogue = createServerFn({ method: "GET" }).handler(async () => {
  const d1 = await import("@/lib/cloudflare-data.server");
  return d1.cloudflareDataConfigured() ? d1.listD1Cakes(true) : getFallbackCakes();
});

export const getCatalogueCake = createServerFn({ method: "POST" })
  .validator((value: unknown) => z.object({ slug: z.string().min(1) }).parse(value))
  .handler(async ({ data }) => {
    const d1 = await import("@/lib/cloudflare-data.server");
    return d1.cloudflareDataConfigured()
      ? d1.findD1Cake(data.slug)
      : (getFallbackCakes().find((cake) => cake.slug === data.slug) ?? null);
  });

export const getCustomGallery = createServerFn({ method: "GET" }).handler(async () => {
  const d1 = await import("@/lib/cloudflare-data.server");
  return d1.cloudflareDataConfigured() ? d1.getD1Gallery() : getFallbackCustomGallery();
});

import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  getFallbackCakes,
  getFallbackCustomGallery,
  hasSupabaseConfig,
  type GallerySlide,
} from "@/lib/local-store";

export type ProductType = "loaf" | "taster_box";

export type Cake = {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  image_key: string;
  sizes: string[];
  flavours: string[];
  display_order: number;
  product_type: ProductType;
  flavour_images: Record<string, string>;
};

const SELECT =
  "id, name, slug, tagline, description, price, image_key, sizes, flavours, display_order, product_type, flavour_images";

export const cakesQueryOptions = () =>
  queryOptions({
    queryKey: ["cakes"],
    queryFn: async (): Promise<Cake[]> => {
      if (!hasSupabaseConfig()) {
        return getFallbackCakes() as Cake[];
      }

      try {
        const { data, error } = await supabase
          .from("cakes")
          .select(SELECT)
          .order("display_order", { ascending: true });
        if (error) throw new Error(error.message);
        return (data ?? []) as Cake[];
      } catch {
        return getFallbackCakes() as Cake[];
      }
    },
  });

export const customGalleryQueryOptions = () =>
  queryOptions({
    queryKey: ["site-content", "custom-order-gallery"],
    queryFn: async (): Promise<GallerySlide[]> => {
      if (!hasSupabaseConfig()) return getFallbackCustomGallery();

      try {
        const { data, error } = await supabase
          .from("site_content")
          .select("value")
          .eq("key", "custom_order_gallery")
          .maybeSingle();
        if (error) throw new Error(error.message);
        const value = data?.value;
        if (!Array.isArray(value)) return getFallbackCustomGallery();
        return value.filter(
          (slide): slide is GallerySlide =>
            typeof slide === "object" &&
            slide !== null &&
            typeof (slide as Record<string, unknown>)["image"] === "string" &&
            typeof (slide as Record<string, unknown>)["alt"] === "string",
        );
      } catch {
        return getFallbackCustomGallery();
      }
    },
  });

export const cakeQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["cake", slug],
    queryFn: async (): Promise<Cake | null> => {
      if (!hasSupabaseConfig()) {
        const cake = getFallbackCakes().find((entry) => entry.slug === slug);
        return (cake ?? null) as Cake | null;
      }

      try {
        const { data, error } = await supabase
          .from("cakes")
          .select(SELECT)
          .eq("slug", slug)
          .maybeSingle();
        if (error) throw new Error(error.message);
        return (data ?? null) as Cake | null;
      } catch {
        const cake = getFallbackCakes().find((entry) => entry.slug === slug);
        return (cake ?? null) as Cake | null;
      }
    },
  });

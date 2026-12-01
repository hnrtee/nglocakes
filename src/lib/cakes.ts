import { queryOptions } from "@tanstack/react-query";
import type { GallerySlide } from "@/lib/local-store";
import { getCatalogue, getCatalogueCake, getCustomGallery } from "@/lib/catalog.functions";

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

export const cakesQueryOptions = () =>
  queryOptions({
    queryKey: ["cakes"],
    queryFn: async (): Promise<Cake[]> => {
      return (await getCatalogue()) as Cake[];
    },
  });

export const customGalleryQueryOptions = () =>
  queryOptions({
    queryKey: ["site-content", "custom-order-gallery"],
    queryFn: async (): Promise<GallerySlide[]> => {
      return (await getCustomGallery()) as GallerySlide[];
    },
  });

export const cakeQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["cake", slug],
    queryFn: async (): Promise<Cake | null> => {
      return (await getCatalogueCake({ data: { slug } })) as Cake | null;
    },
  });

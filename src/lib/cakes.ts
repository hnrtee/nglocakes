import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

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
};

const SELECT =
  "id, name, slug, tagline, description, price, image_key, sizes, flavours, display_order";

export const cakesQueryOptions = () =>
  queryOptions({
    queryKey: ["cakes"],
    queryFn: async (): Promise<Cake[]> => {
      const { data, error } = await supabase
        .from("cakes")
        .select(SELECT)
        .order("display_order", { ascending: true });
      if (error) throw new Error(error.message);
      return (data ?? []) as Cake[];
    },
  });

export const cakeQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["cake", slug],
    queryFn: async (): Promise<Cake | null> => {
      const { data, error } = await supabase
        .from("cakes")
        .select(SELECT)
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return (data ?? null) as Cake | null;
    },
  });

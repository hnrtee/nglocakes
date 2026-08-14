import vanilla from "@/assets/cake-vanilla.jpg";
import chocolate from "@/assets/cake-chocolate.jpg";
import redvelvet from "@/assets/cake-redvelvet.jpg";
import apple from "@/assets/cake-apple.jpg";
import lemon from "@/assets/cake-lemon.jpg";
import almond from "@/assets/cake-almond.jpg";
import carrot from "@/assets/cake-carrot.jpg";
import celebration from "@/assets/cake-celebration.jpg";

const images: Record<string, string> = {
  vanilla,
  chocolate,
  redvelvet,
  apple,
  lemon,
  almond,
  carrot,
  celebration,
};

export function cakeImage(imageKey: string): string {
  return images[imageKey] ?? vanilla;
}

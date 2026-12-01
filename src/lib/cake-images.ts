import vanilla from "@/assets/cake-vanilla.jpg";
import chocolate from "@/assets/cake-chocolate.jpg";
import redvelvet from "@/assets/cake-redvelvet.jpg";
import apple from "@/assets/cake-apple.jpg";
import lemon from "@/assets/cake-lemon.jpg";
import almond from "@/assets/cake-almond.jpg";
import carrot from "@/assets/cake-carrot.jpg";
import celebration from "@/assets/cake-celebration.jpg";
import blueSixteen from "@/assets/custom-gallery/blue-sixteen.png";
import ivoryButterflies from "@/assets/custom-gallery/ivory-butterflies.png";
import princessOne from "@/assets/custom-gallery/princess-one.png";
import tailoredPerfection from "@/assets/custom-gallery/tailored-perfection.png";
import weddingGoldFront from "@/assets/custom-gallery/wedding-gold-front.png";
import weddingGoldFull from "@/assets/custom-gallery/wedding-gold-full.png";

const images: Record<string, string> = {
  vanilla,
  chocolate,
  redvelvet,
  apple,
  lemon,
  almond,
  carrot,
  celebration,
  "custom-blue-sixteen": blueSixteen,
  "custom-ivory-butterflies": ivoryButterflies,
  "custom-princess-one": princessOne,
  "custom-tailored-perfection": tailoredPerfection,
  "custom-wedding-gold-front": weddingGoldFront,
  "custom-wedding-gold-full": weddingGoldFull,
};

export function cakeImage(imageKey: string): string {
  if (!imageKey) return vanilla;
  if (
    imageKey.startsWith("data:") ||
    imageKey.startsWith("/") ||
    imageKey.startsWith("http://") ||
    imageKey.startsWith("https://")
  ) {
    return imageKey;
  }
  return images[imageKey] ?? vanilla;
}

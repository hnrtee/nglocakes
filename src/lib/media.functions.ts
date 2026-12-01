import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const uploadSchema = z.object({
  filename: z.string().trim().min(1).max(160),
  dataUrl: z
    .string()
    .max(7_000_000)
    .regex(/^data:image\/(jpeg|png|webp);base64,/, "Choose a JPG, PNG, or WebP image."),
});

const extensionByType: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const uploadMedia = createServerFn({ method: "POST" })
  .validator((value: unknown) => uploadSchema.parse(value))
  .handler(async ({ data }) => {
    const { requireAdminSession } = await import("@/lib/admin.server");
    const { mediaBucket } = await import("@/lib/cloudflare-data.server");
    await requireAdminSession("owner");
    const bucket = mediaBucket();
    if (!bucket) throw new Error("R2 media storage is not connected yet.");
    const [prefix, encoded] = data.dataUrl.split(",", 2);
    const contentType = prefix?.slice(5, prefix.indexOf(";")) ?? "";
    const extension = extensionByType[contentType];
    if (!encoded || !extension) throw new Error("Unsupported image type.");
    const bytes = Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0));
    const key = `${crypto.randomUUID()}.${extension}`;
    await bucket.put(key, bytes.buffer, {
      httpMetadata: { contentType, cacheControl: "public, max-age=31536000, immutable" },
    });
    return { key, url: `/media/${key}` };
  });

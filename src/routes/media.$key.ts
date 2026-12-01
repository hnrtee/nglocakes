import { createFileRoute } from "@tanstack/react-router";
import { mediaBucket } from "@/lib/cloudflare-data.server";

export const Route = createFileRoute("/media/$key")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/i.test(params.key)) {
          return new Response("Not found", { status: 404 });
        }
        const object = await mediaBucket()?.get(params.key);
        if (!object) return new Response("Not found", { status: 404 });
        const headers = new Headers({ "Cache-Control": "public, max-age=31536000, immutable" });
        object.writeHttpMetadata(headers);
        return new Response(object.body, { headers });
      },
    },
  },
});

import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/admin/checkin-sign")({
  server: {
    handlers: {
      GET: async ({ request }) =>
        (await import("@/lib/checkin/handlers.server")).checkinSignCode(request),
    },
  },
});

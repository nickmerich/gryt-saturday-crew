import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/admin/saturday-list')({
  server: {
    handlers: {
      GET: async ({ request }) => (await import('@/lib/saturday-list.server')).adminSaturdayList(request),
      POST: async ({ request }) => (await import('@/lib/saturday-list.server')).adminSendRunDay(request),
    },
  },
})

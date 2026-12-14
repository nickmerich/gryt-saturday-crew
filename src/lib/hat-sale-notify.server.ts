import { sendInternalTransactionalEmail } from '@/lib/email/send-internal.server'

/** Everyone who is told about each Pittsburgh GRYT Hat sale. */
export const HAT_SALE_RECIPIENTS = ['merichnick@gmail.com', 'nick@gryt.club'] as const

export function isPittsburghHatOrder(order: { type?: string | null; item?: string | null }) {
  return order.type === 'merch' && /pittsburgh/i.test(order.item ?? '')
}

/** Never throws: a failed alert must not fail the payment webhook. */
export async function notifyHatSale(input: {
  orderId: string
  item: string
  quantity: number
  amountCents: number
  buyerEmail: string
  buyerName?: string | null
  fulfillment?: string | null
  test: boolean
}) {
  for (const to of HAT_SALE_RECIPIENTS) {
    try {
      await sendInternalTransactionalEmail({
        templateName: 'hat-sale-notification',
        recipientEmail: to,
        templateData: {
          item: input.item,
          quantity: input.quantity,
          amountCents: input.amountCents,
          buyerEmail: input.buyerEmail,
          buyerName: input.buyerName ?? undefined,
          fulfillment: input.fulfillment ?? undefined,
          test: input.test,
        },
        idempotencyKey: `hat-sale-${input.orderId}-${to === 'nick@gryt.club' ? 'club' : 'gmail'}`,
      })
    } catch (e) {
      console.error('hat sale alert failed', e instanceof Error ? e.message : e)
    }
  }
}

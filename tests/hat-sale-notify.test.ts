import { describe, expect, it, vi } from 'vitest'
vi.mock('@/lib/email/send-internal.server', () => ({ sendInternalTransactionalEmail: vi.fn() }))
import { HAT_SALE_RECIPIENTS, isPittsburghHatOrder } from '@/lib/hat-sale-notify.server'

describe('hat sale alerts', () => {
  it('go to both owner addresses', () => {
    expect([...HAT_SALE_RECIPIENTS].sort()).toEqual(['merichnick@gmail.com', 'nick@gryt.club'])
  })
  it('fire only for Pittsburgh hat merch orders', () => {
    expect(isPittsburghHatOrder({ type: 'merch', item: 'The Pittsburgh GRYT Hat' })).toBe(true)
    expect(isPittsburghHatOrder({ type: 'merch', item: 'The Pittsburgh Cap' })).toBe(true)
    expect(isPittsburghHatOrder({ type: 'support', item: 'Pittsburgh support' })).toBe(false)
    expect(isPittsburghHatOrder({ type: 'merch', item: 'Founding Member Cap' })).toBe(false)
  })
})

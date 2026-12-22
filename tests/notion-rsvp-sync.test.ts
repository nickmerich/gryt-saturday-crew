import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { classifyContact, syncRsvpToNotion } from '../src/lib/notion/sync.server'

const realFetch = globalThis.fetch
const savedEnv = { l: process.env.LOVABLE_API_KEY, n: process.env.NOTION_API_KEY }
let calls: Array<{ url: string; body: any }> = []

beforeEach(() => {
  calls = []
  process.env.LOVABLE_API_KEY = 'test'
  process.env.NOTION_API_KEY = 'test'
  globalThis.fetch = (async (url: any, init: any) => {
    calls.push({ url: String(url), body: JSON.parse(init.body) })
    const body = String(url).endsWith('/query') ? { results: [] } : { id: `page-${calls.length}` }
    return new Response(JSON.stringify(body), { status: 200 })
  }) as any
})

afterEach(() => {
  globalThis.fetch = realFetch
  if (savedEnv.l === undefined) delete process.env.LOVABLE_API_KEY
  else process.env.LOVABLE_API_KEY = savedEnv.l
  if (savedEnv.n === undefined) delete process.env.NOTION_API_KEY
  else process.env.NOTION_API_KEY = savedEnv.n
})

const rsvp = (name: string, contact: string) =>
  syncRsvpToNotion({ name, contact, source: null, eventLabel: 'GRYT Run #34 · Sat, Dec 26 · 7 AM', submittedAt: '2026-12-22T07:00:00Z' })

describe('RSVP contact', () => {
  test('phone numbers in any format become one phone value', () => {
    for (const v of ['4125550123', '412-555-0123', '(412) 555-0123', '+1 412.555.0123', '14125550123']) {
      expect(classifyContact(v)).toEqual({ kind: 'phone', value: '412-555-0123' })
    }
  })

  test('emails, handles and anything else keep their own kind', () => {
    expect(classifyContact(' Ben@Example.com ')).toEqual({ kind: 'email', value: 'ben@example.com' })
    expect(classifyContact('@Runner.412')).toEqual({ kind: 'instagram', value: 'runner.412' })
    expect(classifyContact('12345')).toEqual({ kind: 'other', value: '12345' })
  })
})

describe('RSVP to Notion', () => {
  test('a first name never matches another member, and phone goes in Phone', async () => {
    await rsvp('Ben', '4125550123')
    const queries = calls.filter((c) => c.url.endsWith('/query'))
    expect(queries.map((q) => q.body.filter.property)).toEqual(['Phone'])
    const member = calls.find((c) => c.url.endsWith('/pages'))!.body.properties
    expect(member.Phone).toEqual({ phone_number: '412-555-0123' })
    expect(member['Instagram Handle']).toBeUndefined()
  })

  test('a full name is still tried after contact', async () => {
    await rsvp('Ben Example', 'ben@example.com')
    const queries = calls.filter((c) => c.url.endsWith('/query'))
    expect(queries.map((q) => q.body.filter.property)).toEqual(['Email', 'Name'])
  })
})

import React from 'react'
import { Body, Container, Head, Heading, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  item?: string
  quantity?: number
  amountCents?: number
  buyerEmail?: string
  buyerName?: string
  fulfillment?: string
  test?: boolean
}

const usd = (cents?: number) => (typeof cents === 'number' ? `$${(cents / 100).toFixed(2)}` : 'Unknown')

const Email = ({ item = 'The Pittsburgh GRYT Hat', quantity = 1, amountCents, buyerEmail = 'Unknown', buyerName, fulfillment, test }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`${test ? 'TEST ' : ''}Hat sale: ${quantity} x ${item}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={eyebrow}>GRYT RUN CLUB · {test ? 'TEST SALE' : 'NEW SALE'}</Text>
        <Heading style={h1}>Someone bought the hat.</Heading>
        <Section style={card}>
          <Text style={label}>Item</Text>
          <Text style={value}>{item}</Text>
          <Text style={label}>Quantity</Text>
          <Text style={value}>{quantity}</Text>
          <Text style={label}>Total paid</Text>
          <Text style={value}>{usd(amountCents)}</Text>
          <Text style={label}>Delivery</Text>
          <Text style={value}>{fulfillment === 'pickup' ? 'Saturday pickup' : 'Ship to buyer'}</Text>
          {buyerName && (<><Text style={label}>Buyer</Text><Text style={value}>{buyerName}</Text></>)}
          <Text style={label}>Buyer email</Text>
          <Text style={value}>{buyerEmail}</Text>
        </Section>
        <Text style={footer}>Orders: grytrunclub.com/admin/payments</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `${d.test ? '[TEST] ' : ''}Hat sale: ${d.quantity ?? 1} x ${d.item ?? 'The Pittsburgh GRYT Hat'}`,
  displayName: 'Pittsburgh GRYT Hat sale (owner)',
  previewData: { item: 'The Pittsburgh GRYT Hat', quantity: 1, amountCents: 3500, buyerEmail: 'runner@example.com', fulfillment: 'shipping' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" }
const container = { padding: '32px 28px', maxWidth: '560px', margin: '0 auto' }
const eyebrow = { fontSize: '11px', letterSpacing: '0.18em', fontWeight: 700, color: '#3a7ca5', margin: '0 0 14px' }
const h1 = { fontSize: '28px', lineHeight: 1.1, margin: '0 0 22px', color: '#0a0a0a', fontWeight: 800 }
const card = { border: '1.5px solid #0a0a0a', padding: '20px 22px', background: '#f4f2ed' }
const label = { fontSize: '10px', letterSpacing: '0.16em', textTransform: 'uppercase' as const, fontWeight: 700, color: '#8a8578', margin: '0 0 4px' }
const value = { fontSize: '15px', color: '#0a0a0a', margin: '0 0 12px' }
const footer = { fontSize: '12px', color: '#888', margin: '20px 0 0' }

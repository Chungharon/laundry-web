/**
 * BACKEND HOOK POINTS — replace the bodies of these functions with calls to
 * the Flutter app's Firebase backend and Paystack (KES).
 *
 * Until then everything runs in DEMO MODE: orders live in this browser's
 * localStorage, payments "succeed" after a short delay, and tracking advances
 * through the statuses on a timer. Set DEMO to false once real calls are in.
 *
 * Suggested real wiring:
 *  - createOrder        → Firestore `orders` doc (or a callable Cloud Function)
 *  - startMpesaPayment  → Paystack Charge API with mobile_money (provider "mpesa"),
 *                         called from a Cloud Function / Next route handler so the
 *                         secret key never reaches the browser
 *  - startCardPayment   → Paystack transaction/initialize → redirect to authorization_url
 *  - subscribeToOrder   → Firestore onSnapshot on the order doc (the Flutter driver
 *                         app updates `status`, `driver`, `weighedKg`, `finalTotal`)
 *  - getAvailableSlots  → your scheduling rules / a `slots` collection
 */
import type { BasketLine, Quote } from './pricing'

export const DEMO = true

export type OrderStatus =
  | 'booked'
  | 'driver_assigned'
  | 'picked_up'
  | 'weighed'
  | 'washing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'

export const STATUS_STEPS: { id: OrderStatus; label: string }[] = [
  { id: 'booked', label: 'Booked' },
  { id: 'driver_assigned', label: 'Driver on the way' },
  { id: 'picked_up', label: 'Picked up' },
  { id: 'weighed', label: 'Weighed · balance due' },
  { id: 'washing', label: 'Washing' },
  { id: 'ready', label: 'Ready' },
  { id: 'out_for_delivery', label: 'Out for delivery' },
  { id: 'delivered', label: 'Delivered' },
]

export type NewOrder = {
  lines: BasketLine[]
  name: string
  phone: string // 2547XXXXXXXX
  area: string
  address: string
  notes: string
  pickup: { date: string; slot: string }
  delivery: { date: string; slot: string }
  express: boolean
  quote: Quote
}

export type Order = NewOrder & {
  id: string
  createdAt: number
  status: OrderStatus
  depositPaid: boolean
  balancePaid: boolean
  weighedNote?: string // e.g. "7.4 kg wash & fold"
  finalTotal?: number // set after weighing
  driver?: { name: string; phone: string }
}

export type PaymentResult = { ok: true } | { ok: false; message: string }

// ---------------------------------------------------------------------------

export async function createOrder(input: NewOrder): Promise<Order> {
  // TODO(backend): write to Firestore and return the saved order
  const order: Order = {
    ...input,
    id: 'LH-' + Math.random().toString(36).slice(2, 7).toUpperCase(),
    createdAt: Date.now(),
    status: 'booked',
    depositPaid: false,
    balancePaid: false,
  }
  demoSave(order)
  return order
}

/** Sends an M-Pesa STK push for `amount` KSh to `phone`. Resolves once the customer approves. */
export async function startMpesaPayment(
  orderId: string,
  phone: string,
  amount: number,
  kind: 'deposit' | 'balance'
): Promise<PaymentResult> {
  // TODO(backend): call your server route → Paystack charge (mobile_money: mpesa),
  // then wait for the webhook / poll the transaction until success or failure.
  void phone
  void amount
  await wait(3500)
  demoMarkPaid(orderId, kind)
  return { ok: true }
}

/** Card payment via Paystack. In production this redirects to Paystack's checkout page. */
export async function startCardPayment(orderId: string, amount: number, kind: 'deposit' | 'balance'): Promise<PaymentResult> {
  // TODO(backend): call your server route → Paystack transaction/initialize (currency KES),
  // then `window.location.href = authorization_url`; mark paid from the webhook.
  void amount
  await wait(2000)
  demoMarkPaid(orderId, kind)
  return { ok: true }
}

/** Live updates for one order. Returns an unsubscribe function. */
export function subscribeToOrder(orderId: string, onUpdate: (order: Order | null) => void): () => void {
  // TODO(backend): return onSnapshot(doc(db, 'orders', orderId), (s) => onUpdate(s.data() as Order))
  const push = () => onUpdate(demoLoad(orderId))
  push()
  const timer = window.setInterval(() => {
    demoAdvance(orderId)
    push()
  }, 5000)
  const onStorage = () => push()
  window.addEventListener('storage', onStorage)
  return () => {
    window.clearInterval(timer)
    window.removeEventListener('storage', onStorage)
  }
}

/** Pickup or delivery time windows for a day and area. */
export async function getAvailableSlots(date: string, area: string): Promise<{ slot: string; available: boolean }[]> {
  // TODO(backend): read capacity per area/day
  void area
  const all = ['07:00 – 09:00', '09:00 – 11:00', '11:00 – 13:00', '14:00 – 16:00', '16:00 – 18:00', '18:00 – 20:00']
  const seed = date.split('-').reduce((n, p) => n + Number(p), 0)
  return all.map((slot, i) => ({ slot, available: (seed + i) % 4 !== 0 }))
}

// ---------------------------------------------------------------------------
// Demo storage (delete when the real backend is wired up)

const KEY = 'laundryhub.demoOrders'
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function demoAll(): Record<string, Order> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}
function demoSave(order: Order) {
  const all = demoAll()
  all[order.id] = order
  try {
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {}
}
function demoLoad(id: string): Order | null {
  return demoAll()[id] ?? null
}
function demoMarkPaid(id: string, kind: 'deposit' | 'balance') {
  const o = demoLoad(id)
  if (!o) return
  if (kind === 'deposit') o.depositPaid = true
  else o.balancePaid = true
  demoSave(o)
}
/** Moves a demo order one step along, the way the driver app would. */
function demoAdvance(id: string) {
  const o = demoLoad(id)
  if (!o || !o.depositPaid) return
  const order = STATUS_STEPS.map((s) => s.id)
  const i = order.indexOf(o.status)
  // Stop at "weighed" until the balance is paid
  if (o.status === 'weighed' && !o.balancePaid) return
  if (i >= order.length - 1) return
  const next = order[i + 1]
  o.status = next
  if (next === 'driver_assigned') o.driver = { name: 'Brian O. (demo driver)', phone: '+254700000000' }
  if (next === 'weighed') {
    const factor = 1.12 // demo: the real load came in a little heavier
    o.finalTotal = Math.round((o.quote.total * factor) / 10) * 10
    o.weighedNote = 'Weighed at pickup (demo)'
  }
  demoSave(o)
}

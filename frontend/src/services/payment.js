import { id } from '../utils/helpers.js'
import { notify } from './marketplace.js'

// Demo only. The Spring Boot payment module will verify gateway results.
export function pay(db, b, userId, method, success) {
  if (
    b.customerId !== userId ||
    b.status !== 'Accepted' ||
    db.payments.some((p) => p.bookingId === b.id && p.status === 'Success')
  )
    throw Error('This booking cannot be paid again.')
  db.payments.unshift({
    id: id(),
    bookingId: b.id,
    amount: b.amount,
    method,
    status: success ? 'Success' : 'Failed',
    time: new Date().toISOString(),
  })
  if (!success) {
    notify(db, userId, 'Payment failed. Please try again.', b.id)
    return
  }
  b.status = 'Confirmed'
  notify(db, userId, 'Payment received. Booking confirmed.', b.id)
  notify(db, b.providerId, 'Customer paid. Booking confirmed.', b.id)
}

export function requestRefund(db, b, userId, reason) {
  const p = db.payments.find(
    (x) => x.bookingId === b.id && x.status === 'Success',
  )
  if (!p || b.customerId !== userId || b.status !== 'Cancelled')
    throw Error('This booking is ineligible.')
  if (db.refunds.some((x) => x.paymentId === p.id && x.status !== 'Failed'))
    throw Error('Refund already requested.')
  db.refunds.unshift({
    id: id(),
    bookingId: b.id,
    paymentId: p.id,
    amount: p.amount,
    status: 'Pending',
    reason,
    time: new Date().toISOString(),
  })
  notify(db, 'a1', 'Refund request received', b.id)
  notify(db, userId, 'Refund requested', b.id)
}
export function processTransfer(db, type, recordId, success) {
  const record = db[type].find((x) => x.id === recordId)
  const refund = type === 'refunds'
  const b = db.bookings.find((x) => x.id === record.bookingId)
  if (
    record.status !== 'Pending' &&
    !(type === 'payouts' && record.status === 'Failed')
  )
    throw Error('Already processed.')
  record.status = success ? (refund ? 'Success' : 'Paid') : 'Failed'
  record.updated = new Date().toISOString()
  notify(
    db,
    refund ? b.customerId : b.providerId,
    (refund ? 'Refund' : 'Payout') + ' — ' + record.status,
    b.id,
  )
}

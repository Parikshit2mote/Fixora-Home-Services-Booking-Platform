import test from 'node:test'
import assert from 'node:assert/strict'
import { initialData } from '../src/mocks/sampleData.js'
import {
  addSlot,
  openSlots,
  requestBooking,
  changeStatus,
  availableOffers,
} from '../src/services/marketplace.js'
import { pay, processTransfer, requestRefund } from '../src/services/payment.js'
import { currentBookings, today } from '../src/utils/helpers.js'
import { buildReport } from '../src/utils/report.js'

function bookCleaning(db) {
  const slot = openSlots(db, 'p1', 120)[0]
  const id = requestBooking(db, 'c1', 'os0', slot.id, 'ad1', 'Call first', '')
  return db.bookings.find((b) => b.id === id)
}

test('Request, acceptance, failed payment, retry, completion and payout', () => {
  const db = initialData()
  const b = bookCleaning(db)
  assert.equal(b.status, 'Pending')
  assert.ok(
    db.notifications.some((n) => n.userId === 'p1' && n.bookingId === b.id),
  )
  assert.throws(() => pay(db, b, 'c1', 'UPI', true))
  changeStatus(db, b, 'p1', 'Accepted')
  pay(db, b, 'c1', 'UPI', false)
  assert.equal(b.status, 'Accepted')
  pay(db, b, 'c1', 'UPI', true)
  assert.equal(b.status, 'Confirmed')
  assert.throws(() => pay(db, b, 'c1', 'UPI', true))
  changeStatus(db, b, 'p1', 'In progress')
  assert.throws(() => changeStatus(db, b, 'c1', 'Cancelled'))
  changeStatus(db, b, 'p1', 'Completed')
  assert.throws(() => changeStatus(db, b, 'p1', 'Completed'))
  const payout = db.payouts[0]
  assert.equal(payout.amount, 1349.1)
  assert.equal(payout.bookingId, b.id)
  processTransfer(db, 'payouts', payout.id, false)
  processTransfer(db, 'payouts', payout.id, true)
  assert.equal(payout.status, 'Paid')
  assert.throws(() => processTransfer(db, 'payouts', payout.id, true))
  assert.ok(buildReport(db).includes('"149.90","1349.1","Paid"'))
})
test('Paid cancellation permits one full refund, with retry after failure', () => {
  const db = initialData()
  const b = db.bookings.find((b) => b.id === '1006')
  assert.throws(() => requestRefund(db, b, 'c1', 'Too early'))
  changeStatus(db, b, 'c1', 'Cancelled')
  requestRefund(db, b, 'c1', 'Away')
  assert.throws(() => requestRefund(db, b, 'c1', 'Duplicate'))
  processTransfer(db, 'refunds', db.refunds[0].id, false)
  requestRefund(db, b, 'c1', 'Retry')
  const refund = db.refunds[0]
  processTransfer(db, 'refunds', refund.id, true)
  assert.equal(refund.amount, b.amount)
  assert.equal(refund.status, 'Success')
  assert.throws(() => requestRefund(db, b, 'c1', 'Again'))
  assert.ok(openSlots(db, 'p1', 45).some((s) => s.id === b.slotId))
})
test('Reserved slots cannot be booked twice and rejection releases a slot', () => {
  const db = initialData()
  const b = bookCleaning(db)
  assert.throws(() => requestBooking(db, 'c1', 'os0', b.slotId, 'ad1', '', ''))
  changeStatus(db, b, 'p1', 'Rejected')
  assert.equal(bookCleaning(db).slotId, b.slotId)
})
test('Providers cannot publish overlapping slots or use blocked slots', () => {
  const db = initialData()
  const start = today(10) + 'T09:00'
  addSlot(db, 'p1', start, 60)
  assert.throws(() => addSlot(db, 'p1', today(10) + 'T09:45', 30))
  addSlot(db, 'p2', start, 60)
  const slot = db.slots.at(-2)
  assert.ok(!openSlots(db, 'p1', 120).includes(slot))
  slot.blocked = true
  assert.ok(!openSlots(db, 'p1', 30).includes(slot))
})
test('Suspension, verification and paused offers control listings', () => {
  const db = initialData()
  const p = db.profiles[0]
  assert.equal(availableOffers(db, 's0').length, 1)
  p.status = 'Pending'
  assert.equal(availableOffers(db, 's0').length, 0)
  p.status = 'Verified'
  db.users.find((u) => u.id === 'p1').disabled = true
  assert.equal(availableOffers(db, 's0').length, 0)
  db.users.find((u) => u.id === 'p1').disabled = false
  db.offers[0].paused = true
  assert.throws(() => bookCleaning(db))
})
test('Another provider cannot access or accept the job, and the booked price stays fixed', () => {
  const db = initialData()
  const b = bookCleaning(db)
  const other = db.users.find((u) => u.id === 'p2')
  assert.ok(!currentBookings(db, other).includes(b))
  assert.throws(() => changeStatus(db, b, 'p2', 'Accepted'))
  db.offers[0].price = 999
  db.addresses[0].city = 'Mumbai'
  assert.equal(b.amount, 1499)
  assert.ok(b.address.includes('Pune'))
})

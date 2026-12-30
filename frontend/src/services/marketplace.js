import { id, fullAddress } from '../utils/helpers.js'

export function notify(db, userId, message, bookingId) {
  db.notifications.unshift({
    id: id(),
    userId,
    message,
    bookingId,
    time: new Date().toISOString(),
  })
}

export function isFree(db, slot) {
  if (slot.blocked || Date.parse(slot.start) <= Date.now()) return false
  return !db.bookings.some(
    (b) =>
      b.slotId === slot.id && !['Cancelled', 'Rejected'].includes(b.status),
  )
}

export function openSlots(db, providerId, minutes) {
  return db.slots
    .filter(
      (s) =>
        s.providerId === providerId && s.minutes >= minutes && isFree(db, s),
    )
    .sort((a, b) => a.start.localeCompare(b.start))
}

export function addSlot(db, providerId, start, minutes) {
  const from = Date.parse(start)
  const end = from + minutes * 60000
  if (!Number.isFinite(from) || from <= Date.now() || minutes < 15)
    throw Error('Choose a future appointment.')
  const overlap = db.slots.some((s) => {
    const existing = Date.parse(s.start)
    return (
      s.providerId === providerId &&
      from < existing + s.minutes * 60000 &&
      end > existing
    )
  })
  if (overlap)
    throw Error('That time overlaps another slot, including blocked slots.')
  db.slots.push({ id: id(), providerId, start, minutes })
}

export function availableOffers(db, serviceId) {
  return db.offers
    .filter((o) => {
      const provider = db.users.find((u) => u.id === o.providerId)
      const profile = db.profiles.find((p) => p.userId === o.providerId)
      return (
        o.serviceId === serviceId &&
        !o.paused &&
        provider &&
        !provider.disabled &&
        profile?.status === 'Verified'
      )
    })
    .sort((a, b) => a.price - b.price)
}

export function requestBooking(
  db,
  customerId,
  offerId,
  slotId,
  addressId,
  notes,
  photo,
) {
  const offer = db.offers.find((o) => o.id === offerId)
  const service = db.services.find((s) => s.id === offer?.serviceId)
  const address = db.addresses.find(
    (a) => a.id === addressId && a.userId === customerId,
  )
  if (
    !service ||
    service.paused ||
    !availableOffers(db, service.id).includes(offer)
  )
    throw Error('This offer is unavailable.')
  if (!address) throw Error('Select a saved address.')
  const slot = openSlots(db, offer.providerId, service.minutes).find(
    (s) => s.id === slotId,
  )
  if (!slot) throw Error('Slot unavailable. Please choose another time.')
  // Keep the selected price, rate and address even if the catalog changes later.
  const booking = {
    id: String(1001 + db.bookings.length),
    customerId,
    providerId: offer.providerId,
    serviceId: service.id,
    offerId,
    slotId,
    addressId,
    name: service.name,
    category: service.category,
    time: slot.start,
    address: fullAddress(address),
    notes,
    photo,
    amount: offer.price,
    rate: 10,
    status: 'Pending',
    created: new Date().toISOString(),
  }
  db.bookings.unshift(booking)
  notify(db, offer.providerId, 'New request for ' + service.name, booking.id)
  notify(db, customerId, 'Booking request sent', booking.id)
  return booking.id
}

export function changeStatus(db, b, userId, next) {
  const providerSteps = {
    Pending: ['Accepted', 'Rejected'],
    Confirmed: ['In progress'],
    'In progress': ['Completed'],
  }
  const canCancel =
    userId === b.customerId &&
    next === 'Cancelled' &&
    ['Pending', 'Accepted', 'Confirmed'].includes(b.status)
  const canUpdate =
    userId === b.providerId && providerSteps[b.status]?.includes(next)
  if (!canUpdate && !canCancel) throw Error('This action is unavailable.')
  if (next === 'Completed') {
    const payment = db.payments.find(
      (p) => p.bookingId === b.id && p.status === 'Success',
    )
    if (!payment || db.payouts.some((p) => p.bookingId === b.id))
      throw Error('Payment or payout check failed.')
    b.completed = new Date().toISOString()
    const amount = Number(((b.amount * (100 - b.rate)) / 100).toFixed(2))
    db.payouts.unshift({
      id: id(),
      bookingId: b.id,
      paymentId: payment.id,
      amount,
      status: 'Pending',
      time: b.completed,
    })
    notify(db, 'a1', 'Payout ready for review', b.id)
  }
  if (next === 'Cancelled') b.cancelled = new Date().toISOString()
  b.status = next
  notify(db, b.customerId, b.name + ' — ' + next, b.id)
  notify(db, b.providerId, b.name + ' — ' + next, b.id)
}

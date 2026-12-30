export const categories = [
  'Home Cleaning',
  'Appliance Repair',
  'Plumbing',
  'Electrical',
  'Carpentry',
  'Painting',
]
const photos = [
  './images/cleaning.webp',
  './images/ac.webp',
  './images/tap.webp',
  './images/switch.webp',
  './images/furniture.webp',
  './images/painting.webp',
]
export function serviceImage(category) {
  return photos[categories.indexOf(category)]
}
export function money(amount) {
  return (
    '₹' + Number(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 })
  )
}
export function today(offset = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toLocaleDateString('sv-SE')
}
export function dateTime(time) {
  return new Date(time).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}
export function id() {
  return crypto.randomUUID().slice(0, 12)
}
export function fullAddress(a) {
  return [a.line, a.landmark, a.city, a.state, a.pin].filter(Boolean).join(', ')
}
export function searchText(value, query) {
  return value.toLowerCase().includes(query.trim().toLowerCase())
}
export function total(records) {
  return records.reduce((sum, row) => sum + row.amount, 0)
}
export function currentBookings(db, user) {
  if (user.role === 'Admin') return db.bookings
  if (user.role === 'Provider')
    return db.bookings.filter((b) => b.providerId === user.id)
  return db.bookings.filter((b) => b.customerId === user.id)
}
export function providerReviews(db, providerId) {
  return db.reviews.filter(
    (r) =>
      !r.hidden &&
      db.bookings.some(
        (b) => b.id === r.bookingId && b.providerId === providerId,
      ),
  )
}
export function rating(db, providerId) {
  const reviews = providerReviews(db, providerId)
  if (!reviews.length) return 'New'
  return (
    reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
  ).toFixed(1)
}
export function readImage(file) {
  if (!file?.size) return ''
  if (
    file.size > 500000 ||
    !['image/jpeg', 'image/webp', 'image/png'].includes(file.type)
  )
    throw Error('Choose a JPG, PNG or WebP under 500 KB.')
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(Error('Cannot open the image.'))
    reader.readAsDataURL(file)
  })
}

import { today, categories, fullAddress } from '../utils/helpers.js'

export function initialData() {
  const users = [
    {
      id: 'c1',
      name: 'Aarav Sharma',
      email: 'aarav@fixora.demo',
      role: 'Customer',
      phone: '9899000001',
    },
    {
      id: 'p1',
      name: 'Rohan Patil',
      email: 'rohan@fixora.demo',
      role: 'Provider',
      phone: '9899000002',
    },
    {
      id: 'a1',
      name: 'Ananya Rao',
      email: 'ananya@fixora.demo',
      role: 'Admin',
      phone: '9899000003',
    },
    {
      id: 'p2',
      name: 'Vijay Shah',
      email: 'vijay@fixora.demo',
      role: 'Provider',
      phone: '9899000004',
    },
    {
      id: 'p3',
      name: 'Mira Desai',
      email: 'mira@fixora.demo',
      role: 'Provider',
      phone: '9899000005',
    },
  ]
  const profiles = [
    {
      userId: 'p1',
      business: 'Patil Home Care',
      years: 6,
      city: 'Pune',
      pin: '411045',
      status: 'Verified',
      bio: 'Home maintenance and installation in Baner.',
    },
    {
      userId: 'p2',
      business: 'Vijay Repairs',
      years: 4,
      city: 'Pune',
      pin: '411007',
      status: 'Verified',
      bio: 'Appliances, electrical fittings and plumbing in Aundh.',
    },
    {
      userId: 'p3',
      business: 'Mira Interiors',
      years: 5,
      city: 'Pune',
      pin: '411038',
      status: 'Pending',
      bio: 'Home painting and furniture repairs.',
    },
  ]
  const addresses = [
    {
      id: 'ad1',
      userId: 'c1',
      label: 'Home',
      line: 'B-402, Orchid Heights, Baner',
      city: 'Pune',
      state: 'Maharashtra',
      pin: '411045',
    },
  ]
  const services = [
    {
      name: 'Full home cleaning',
      price: 1499,
      minutes: 120,
      description: 'Dusting, floor care and kitchen surface cleaning.',
    },
    {
      name: 'AC repair and service',
      price: 599,
      minutes: 60,
      description: 'Filter cleaning, cooling test and fault inspection.',
    },
    {
      name: 'Tap and mixer repair',
      price: 249,
      minutes: 45,
      description: 'Leak inspection, adjustment and water flow check.',
    },
    {
      name: 'Switch and socket repair',
      price: 199,
      minutes: 30,
      description: 'Inspection and replacement of a faulty switch or socket.',
    },
    {
      name: 'Furniture assembly',
      price: 499,
      minutes: 60,
      description: 'Assembly and fitting of a chair, table or shelf.',
    },
    {
      name: 'Interior wall painting',
      price: 999,
      minutes: 120,
      description: 'Surface preparation and painting of one wall.',
    },
    {
      name: 'Bathroom deep cleaning',
      price: 449,
      minutes: 60,
      description: 'Cleaning of tiles, basin and fittings.',
    },
    {
      name: 'Washing machine repair',
      price: 399,
      minutes: 60,
      description: 'Inspection of wash cycle, inlet and drainage.',
    },
    {
      name: 'Drain unclogging',
      price: 349,
      minutes: 45,
      description: 'Removal of minor kitchen or bathroom blockages.',
    },
    {
      name: 'Ceiling fan installation',
      price: 349,
      minutes: 45,
      description: 'Mounting, connecting and testing one fan.',
    },
    {
      name: 'Door repair',
      price: 299,
      minutes: 45,
      description: 'Hinge adjustment and alignment check.',
    },
    {
      name: 'Paint touch-up',
      price: 399,
      minutes: 60,
      description: 'Small patch repairs and repainting.',
    },
  ].map((s, i) => ({ ...s, id: 's' + i, category: categories[i % 6] }))

  const offers = []
  for (const s of services) {
    offers.push({
      id: 'o' + s.id,
      providerId: 'p1',
      serviceId: s.id,
      price: s.price,
    })
    if ([categories[1], categories[2], categories[3]].includes(s.category)) {
      offers.push({
        id: 'v' + s.id,
        providerId: 'p2',
        serviceId: s.id,
        price: s.price + 100,
      })
    }
  }
  const slots = []
  for (const providerId of ['p1', 'p2']) {
    for (let day = 1; day <= 7; day++) {
      for (const time of ['09:00', '12:00', '15:00', '18:00']) {
        slots.push({
          id: 'sl' + slots.length,
          providerId,
          start: today(day) + 'T' + time,
          minutes: 120,
        })
      }
    }
  }
  const bookings = []
  const payments = []
  const payouts = []
  const states = [
    'Pending',
    'Accepted',
    'Confirmed',
    'In progress',
    'Completed',
    'Completed',
    'Cancelled',
    'Completed',
  ]
  states.forEach((status, i) => {
    const s = services[i]
    const providerId = i === 7 ? 'p2' : 'p1'
    let slot = slots[i]
    if (i >= 3) {
      slot = {
        id: 'old' + i,
        start: today(i === 3 ? 0 : -i) + 'T09:00',
        providerId,
        minutes: 120,
      }
      slots.push(slot)
    }
    const b = {
      id: String(1008 - i),
      customerId: 'c1',
      providerId,
      serviceId: s.id,
      offerId: (i === 7 ? 'v' : 'o') + s.id,
      slotId: slot.id,
      addressId: 'ad1',
      address: fullAddress(addresses[0]),
      name: s.name,
      category: s.category,
      time: slot.start,
      amount: s.price + (i === 7 ? 100 : 0),
      rate: 10,
      status,
      created: today(-10) + 'T08:00',
      notes: 'Please call on arrival.',
    }
    bookings.push(b)
    if (i >= 2) {
      const payment = {
        id: 'pay' + i,
        bookingId: b.id,
        status: 'Success',
        method: 'UPI',
        amount: b.amount,
        time: today(-9) + 'T11:00',
      }
      payments.push(payment)
      if (status === 'Completed') {
        b.completed = slot.start
        payouts.push({
          id: 'po' + i,
          bookingId: b.id,
          paymentId: payment.id,
          amount: Number((b.amount * 0.9).toFixed(2)),
          status: i === 4 ? 'Pending' : 'Paid',
          time: slot.start,
        })
      }
    }
  })
  const reviews = [
    { bookingId: '1003', rating: 5, text: 'Neat finish and on time.' },
    { bookingId: '1001', rating: 4, text: 'Explained the issue clearly.' },
  ]
  const complaints = [
    {
      id: 'issue1',
      bookingId: '1002',
      userId: 'c1',
      subject: 'Refund question',
      text: 'How do I request a refund?',
      status: 'Open',
      time: today(-1) + 'T10:15',
    },
  ]
  const notifications = [
    {
      id: 'n1',
      userId: 'c1',
      message: 'AC repair accepted. Pay to confirm.',
      bookingId: '1007',
    },
    {
      id: 'n2',
      userId: 'p1',
      message: 'New cleaning request',
      bookingId: '1008',
    },
    {
      id: 'n3',
      userId: 'a1',
      message: 'Mira Interiors is waiting for verification.',
    },
  ].map((n) => ({ ...n, time: new Date().toISOString() }))
  return {
    users,
    profiles,
    addresses,
    services,
    offers,
    slots,
    bookings,
    payments,
    payouts,
    refunds: [],
    reviews,
    complaints,
    notifications,
  }
}

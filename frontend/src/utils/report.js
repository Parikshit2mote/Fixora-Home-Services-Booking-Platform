function csvCell(value) {
  let text = String(value ?? '').replaceAll('"', '""')
  if (/^\s*[=+@-]/.test(text)) text = "'" + text
  return '"' + text + '"'
}
export function buildReport(db) {
  const rows = [
    [
      'Booking',
      'Appointment',
      'Service',
      'Provider',
      'Status',
      'Price INR',
      'Paid INR',
      'Refunded INR',
      'Commission INR',
      'Provider INR',
      'Payout status',
    ],
  ]
  for (const b of db.bookings) {
    const provider = db.users.find((u) => u.id === b.providerId)
    const payment = db.payments.find(
      (x) => x.bookingId === b.id && x.status === 'Success',
    )
    const refund = db.refunds.find(
      (x) => x.bookingId === b.id && x.status === 'Success',
    )
    const payout = db.payouts.find((x) => x.bookingId === b.id)
    rows.push([
      b.id,
      b.time,
      b.name,
      provider.name,
      b.status,
      b.amount,
      payment?.amount || 0,
      refund?.amount || 0,
      payout ? (b.amount - payout.amount).toFixed(2) : 0,
      payout?.amount || 0,
      payout?.status,
    ])
  }
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
}
export function downloadReport(db) {
  const csv = new Blob(['\uFEFF', buildReport(db)], {
    type: 'text/csv;charset=utf-8',
  })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(csv)
  link.download = 'Fixora-report.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 2000)
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Title, Empty, Row, Status } from '../components/Common'
import { currentBookings, dateTime, money, total } from '../utils/helpers'
import { processTransfer } from '../services/payment'
import { downloadReport } from '../utils/report'

export default function Finance() {
  const { db, user, update } = useApp()
  const admin = user.role === 'Admin'
  const provider = user.role === 'Provider'
  const bookings = currentBookings(db, user)
  const records = (type) =>
    db[type].filter((r) => bookings.some((b) => b.id === r.bookingId))
  const payouts = records('payouts')
  const paid = total(payouts.filter((p) => p.status === 'Paid'))
  const payments = total(
    records('payments').filter((p) => p.status === 'Success'),
  )
  const refunded = total(
    records('refunds').filter((p) => p.status === 'Success'),
  )
  const fees = payouts.reduce(
    (sum, p) =>
      sum + bookings.find((b) => b.id === p.bookingId).amount - p.amount,
    0,
  )
  const tabs = provider
    ? ['payouts']
    : admin
      ? ['payments', 'refunds', 'payouts']
      : ['payments', 'refunds']
  const [type, setType] = useState(tabs[0])
  const [selected, setSelected] = useState('')
  function process(record, success) {
    const ok = update(
      (data) => processTransfer(data, type, record.id, success),
      'Demo result recorded',
    )
    if (ok) setSelected('')
  }
  return (
    <>
      <Title
        action={
          admin && (
            <button
              className="btn btn-outline-success btn-sm"
              onClick={() => downloadReport(db)}
            >
              Export report (CSV)
            </button>
          )
        }
      >
        {provider
          ? 'Earnings and payouts'
          : admin
            ? 'Finance'
            : 'Payments and refunds'}
      </Title>
      <div className="panel mb-4">
        {provider ? (
          <p>
            Earned <b>{money(total(payouts))}</b> · Paid <b>{money(paid)}</b> ·
            Outstanding <b>{money(total(payouts) - paid)}</b>
          </p>
        ) : (
          <p>
            Gross payments <b>{money(payments)}</b> · Refunded{' '}
            <b>{money(refunded)}</b>
          </p>
        )}
        {admin && (
          <p>
            Commission on completed work <b>{money(fees)}</b> · Paid to
            providers <b>{money(paid)}</b>
          </p>
        )}
        <small>All transactions are simulated.</small>
      </div>
      <div className="actions mb-3">
        {tabs.map((t) => (
          <button
            key={t}
            className={
              type === t ? 'btn btn-success' : 'btn btn-outline-success'
            }
            onClick={() => {
              setType(t)
              setSelected('')
            }}
          >
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      {!records(type).length && <Empty />}
      {records(type).map((record) => {
        const b = bookings.find((b) => b.id === record.bookingId)
        const canProcess =
          admin &&
          (record.status === 'Pending' ||
            (type === 'payouts' && record.status === 'Failed'))
        const refundedPayment =
          type === 'payments' &&
          db.refunds.some(
            (x) => x.paymentId === record.id && x.status === 'Success',
          )
        return (
          <div key={record.id}>
            <Row
              title={b.name + ' · ' + money(record.amount)}
              info={
                <>
                  {dateTime(record.updated || record.time)} · {record.method}{' '}
                  {record.id}
                  {record.reason && <div>Reason · {record.reason}</div>}
                  {type === 'payouts' && (
                    <div>
                      {db.users.find((u) => u.id === b.providerId).name} · Gross{' '}
                      {money(b.amount)} · Commission {b.rate}% (
                      {money(b.amount - record.amount)})
                    </div>
                  )}
                </>
              }
            >
              <Status value={refundedPayment ? 'Refunded' : record.status} />
              <Link to={'/booking/' + b.id}>#{b.id}</Link>
              {canProcess && (
                <button
                  className="btn btn-sm btn-outline-success"
                  onClick={() => setSelected(record.id)}
                >
                  Process
                </button>
              )}
            </Row>
            {selected === record.id && canProcess && (
              <div className="panel">
                <p>
                  Simulate a {type === 'refunds' ? 'refund' : 'payout'} of{' '}
                  {money(record.amount)} for #{b.id}.
                </p>
                <div className="actions">
                  <button
                    className="btn btn-success"
                    onClick={() => process(record, true)}
                  >
                    Record success
                  </button>
                  <button
                    className="btn btn-outline-danger"
                    onClick={() => process(record, false)}
                  >
                    Record failure
                  </button>
                  <button
                    className="btn btn-light"
                    onClick={() => setSelected('')}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </>
  )
}

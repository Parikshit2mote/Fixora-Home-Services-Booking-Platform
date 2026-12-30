import { Link, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { pay } from '../../services/payment'
import { Empty, formValues } from '../../components/Common'
import { money } from '../../utils/helpers'
export function Checkout() {
  const { id } = useParams()
  const { user, db, update } = useApp()
  const navigate = useNavigate()
  const b = db.bookings.find(
    (b) => b.id === id && b.customerId === user.id && b.status === 'Accepted',
  )
  if (!b) return <Empty>Only accepted, unpaid bookings can be paid.</Empty>
  function submit(e) {
    e.preventDefault()
    const v = formValues(e.currentTarget)
    const success = v.outcome === 'Success'
    if (
      update(
        (data) =>
          pay(
            data,
            data.bookings.find((x) => x.id === id),
            user.id,
            v.method,
            success,
          ),
        '',
      )
    ) {
      navigate('/payment-result/' + id, { replace: true })
    }
  }
  return (
    <form className="panel narrow" onSubmit={submit}>
      <h2>Payment · #{id}</h2>
      <p>{b.name}</p>
      <h3>Total {money(b.amount)}</h3>
      <p className="alert alert-info">
        Razorpay simulation. No banking details or real payments.
      </p>
      <label>
        Payment method
        <select name="method" className="form-select">
          <option>UPI</option>
          <option>Card</option>
          <option>Net banking</option>
        </select>
      </label>
      <label>
        Demo outcome
        <select name="outcome" className="form-select">
          <option>Success</option>
          <option>Failed</option>
        </select>
      </label>
      <button className="btn btn-success">Pay {money(b.amount)}</button>{' '}
      <Link to={'/booking/' + id}>Back</Link>
    </form>
  )
}
export function PaymentResult() {
  const { db, user } = useApp()
  const { id } = useParams()
  const b = db.bookings.find((b) => b.id === id && b.customerId === user.id)
  const p = db.payments.find((p) => p.bookingId === id)
  if (!b || !p) return <Empty>Payment unavailable.</Empty>
  return (
    <div className="panel narrow">
      <h2>Payment {p.status === 'Success' ? 'successful' : 'failed'}</h2>
      <p>
        {b.name} · {money(p.amount)} · {p.method}
      </p>
      <p>Demo reference {p.id}</p>
      {p.status === 'Failed' && b.status === 'Accepted' && (
        <Link to={'/pay/' + id} className="btn btn-success">
          Retry payment
        </Link>
      )}{' '}
      <Link to={'/booking/' + id}>View booking</Link>
    </div>
  )
}

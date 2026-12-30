import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import {
  currentBookings,
  dateTime,
  money,
  searchText,
  serviceImage,
} from '../utils/helpers'
import { changeStatus, notify } from '../services/marketplace'
import { requestRefund } from '../services/payment'
import { Empty, Row, Title, Status, formValues } from '../components/Common'

export function BookingList({ items }) {
  const { db, user } = useApp()
  if (!items.length) return <Empty>No bookings found.</Empty>
  return items.map((b) => {
    const provider = db.users.find((x) => x.id === b.providerId)
    const customer = db.users.find((x) => x.id === b.customerId)
    return (
      <Row
        key={b.id}
        title={'#' + b.id + ' · ' + b.name}
        info={
          <>
            {dateTime(b.time)} · {money(b.amount)}
            <br />
            {user.role === 'Customer' ? provider.name : customer.name}
          </>
        }
      >
        <Status value={b.status} />
        <Link
          className="btn btn-sm btn-outline-success"
          to={'/booking/' + b.id}
        >
          Details
        </Link>
      </Row>
    )
  })
}

export function Bookings() {
  const { user, db } = useApp()
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const items = currentBookings(db, user).filter(
    (b) =>
      (!status || status === b.status) &&
      searchText('#' + b.id + ' ' + b.name, search),
  )
  return (
    <>
      <Title>{user.role === 'Provider' ? 'My jobs' : 'Bookings'}</Title>
      <div className="filters">
        <input
          type="search"
          placeholder="Booking number or service"
          aria-label="Find booking"
          className="form-control"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-select"
          aria-label="Booking status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {[
            'Pending',
            'Accepted',
            'Confirmed',
            'In progress',
            'Completed',
            'Cancelled',
            'Rejected',
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <BookingList items={items} />
    </>
  )
}

export function BookingDetails() {
  const { id } = useParams()
  const { user, db, update } = useApp()
  const b = currentBookings(db, user).find((x) => x.id === id)
  if (!b) return <Empty>Booking unavailable</Empty>
  const provider = user.role === 'Provider'
  const customer = user.role === 'Customer'
  const status = b.status
  const payment = db.payments.find(
    (p) => p.bookingId === id && p.status === 'Success',
  )
  const refund = db.refunds.find((r) => r.bookingId === id)
  const payout = db.payouts.find((p) => p.bookingId === id)
  const review = db.reviews.find((r) => r.bookingId === id)
  function change(next) {
    if (
      ['Rejected', 'Completed', 'Cancelled'].includes(next) &&
      !window.confirm('Change this booking to ' + next + '?')
    )
      return
    update(
      (data) =>
        changeStatus(
          data,
          data.bookings.find((x) => x.id === id),
          user.id,
          next,
        ),
      'Booking updated',
    )
  }
  function submitRefund(e) {
    e.preventDefault()
    const { reason } = formValues(e.currentTarget)
    update((data) => {
      if (!reason) throw Error('Enter a reason.')
      requestRefund(data, b, user.id, reason)
    }, 'Refund requested')
  }
  function submitReview(e) {
    e.preventDefault()
    const v = formValues(e.currentTarget)
    update((data) => {
      if (!v.text) throw Error('Enter your feedback.')
      if (data.reviews.some((r) => r.bookingId === id))
        throw Error('Review already received.')
      data.reviews.push({
        bookingId: id,
        rating: Number(v.rating),
        text: v.text,
      })
      notify(data, b.providerId, 'New customer review', id)
    }, 'Review published')
  }
  return (
    <>
      <Link to="/bookings">Back to bookings</Link>
      <Title action={<Status value={status} />}>Booking #{id}</Title>
      <div className="row g-4">
        <div className="col-md-5">
          <div className="panel">
            <img
              className="service-image mb-3"
              alt=""
              src={serviceImage(b.category)}
            />
            <h3>
              {b.name} · {money(b.amount)}
            </h3>
            <p>{dateTime(b.time)}</p>
            <p>{b.address}</p>
            {b.notes && <p>Notes · {b.notes}</p>}
            {b.photo && (
              <img
                className="sample-image"
                src={b.photo}
                alt="Uploaded problem"
              />
            )}
          </div>
        </div>
        <div className="col-md-7">
          <div className="panel">
            <h3>Booking details</h3>
            {[b.customerId, b.providerId].map((key) => {
              const person = db.users.find((u) => u.id === key)
              return (
                <Row
                  key={key}
                  title={person.role}
                  info={person.name + ' · ' + person.phone}
                />
              )
            })}
            <Row title="Requested" info={dateTime(b.created)} />
            {b.completed && (
              <Row title="Completed" info={dateTime(b.completed)} />
            )}
            {b.cancelled && (
              <Row title="Cancelled" info={dateTime(b.cancelled)} />
            )}
            {payment && (
              <Row
                title="Payment"
                info={payment.method + ' · ' + money(payment.amount)}
              >
                <Status
                  value={refund?.status === 'Success' ? 'Refunded' : 'Paid'}
                />
              </Row>
            )}
            {refund && (
              <Row title="Refund" info={money(refund.amount)}>
                <Status value={refund.status} />
              </Row>
            )}
            {!customer && payout && (
              <Row title="Payout" info={money(payout.amount)}>
                <Status value={payout.status} />
              </Row>
            )}
            <div className="actions my-3">
              {provider && status === 'Pending' && (
                <>
                  <button
                    className="btn btn-success"
                    onClick={() => change('Accepted')}
                  >
                    Accept booking
                  </button>
                  <button
                    className="btn btn-outline-danger"
                    onClick={() => change('Rejected')}
                  >
                    Reject
                  </button>
                </>
              )}
              {provider && status === 'Confirmed' && (
                <button
                  className="btn btn-success"
                  onClick={() => change('In progress')}
                >
                  Start job
                </button>
              )}
              {provider && status === 'In progress' && (
                <button
                  className="btn btn-success"
                  onClick={() => change('Completed')}
                >
                  Complete job
                </button>
              )}
              {customer && status === 'Accepted' && (
                <Link className="btn btn-success" to={'/pay/' + id}>
                  Pay now
                </Link>
              )}
              {customer &&
                ['Pending', 'Accepted', 'Confirmed'].includes(status) && (
                  <button
                    className="btn btn-outline-danger"
                    onClick={() => change('Cancelled')}
                  >
                    Cancel booking
                  </button>
                )}
              {customer &&
                ['Rejected', 'Cancelled', 'Completed'].includes(status) && (
                  <Link to={'/service/' + b.serviceId}>Book again</Link>
                )}
              {user.role !== 'Admin' ? (
                <Link to={'/complaints?booking=' + id}>Raise complaint</Link>
              ) : (
                <Link to="/finance">Open finance</Link>
              )}
            </div>
            {customer && status === 'Pending' && (
              <p>Waiting for the provider to accept your request.</p>
            )}
            {provider && status === 'Accepted' && (
              <p>Waiting for customer payment.</p>
            )}
            {customer &&
              payment &&
              status === 'Cancelled' &&
              (!refund || refund.status === 'Failed') && (
                <form onSubmit={submitRefund}>
                  <label>
                    Reason for refund
                    <textarea
                      className="form-control"
                      name="reason"
                      maxLength={400}
                      required
                    />
                  </label>
                  <button className="btn btn-success">
                    Request refund of {money(b.amount)}
                  </button>
                </form>
              )}
            {review && !review.hidden && (
              <Row
                title={'Review · ' + review.rating + '/5'}
                info={review.text}
              />
            )}
            {customer && status === 'Completed' && !review && (
              <form onSubmit={submitReview}>
                <h3>Rate your service</h3>
                <label>
                  Rating
                  <select className="form-select" name="rating">
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} out of 5
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Feedback
                  <textarea
                    required
                    name="text"
                    maxLength={500}
                    className="form-control"
                  />
                </label>
                <button className="btn btn-success">Submit review</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

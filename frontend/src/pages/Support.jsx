import { Link, useSearchParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import {
  Title,
  Empty,
  Status,
  Row,
  Field,
  formValues,
} from '../components/Common'
import {
  dateTime,
  providerReviews,
  id,
  currentBookings,
} from '../utils/helpers'
import { notify } from '../services/marketplace'
export function Notifications() {
  const { user, db, update } = useApp()
  const alerts = db.notifications.filter((n) => n.userId === user.id)
  function mark(key) {
    update((data) => {
      for (const n of data.notifications) {
        if (n.userId === user.id && (!key || n.id === key)) n.read = true
      }
    }, '')
  }
  return (
    <>
      <Title
        action={
          <button className="link-button" onClick={() => mark()}>
            Mark all read
          </button>
        }
      >
        Notifications
      </Title>
      {!alerts.length && <Empty>No notifications yet.</Empty>}
      {alerts.map((n) => (
        <Row key={n.id} title={n.message} info={dateTime(n.time)}>
          {!n.read && (
            <button
              className="btn btn-sm btn-outline-success"
              onClick={() => mark(n.id)}
            >
              Mark read
            </button>
          )}
          {n.bookingId && (
            <Link onClick={() => mark(n.id)} to={'/booking/' + n.bookingId}>
              Booking #{n.bookingId}
            </Link>
          )}
        </Row>
      ))}
    </>
  )
}

export function Complaints() {
  const { db, user, update } = useApp()
  const [params] = useSearchParams()
  const admin = user.role === 'Admin'
  const issues = db.complaints.filter((c) => admin || c.userId === user.id)
  const bookings = currentBookings(db, user)
  function create(e) {
    e.preventDefault()
    const v = formValues(e.currentTarget)
    if (
      update((data) => {
        if (!v.text || !v.subject) throw Error('Add a subject and description.')
        data.complaints.unshift({
          ...v,
          id: id(),
          status: 'Open',
          userId: user.id,
          time: new Date().toISOString(),
        })
        notify(data, 'a1', 'New complaint · ' + v.subject, v.bookingId)
      }, 'Complaint submitted')
    )
      e.currentTarget.reset()
  }
  function resolve(e, issue) {
    e.preventDefault()
    const { answer } = formValues(e.currentTarget)
    update((data) => {
      if (!answer) throw Error('Enter a resolution.')
      const c = data.complaints.find((c) => c.id === issue.id)
      c.status = 'Resolved'
      c.answer = answer
      c.resolved = new Date().toISOString()
      notify(data, c.userId, 'Complaint resolved · ' + answer, c.bookingId)
    }, 'Complaint resolved')
  }
  return (
    <>
      <Title>Complaints</Title>
      {!admin && bookings.length > 0 && (
        <form className="panel mb-4" onSubmit={create}>
          <h3>Raise a complaint</h3>
          <label>
            Booking
            <select
              className="form-select"
              name="bookingId"
              defaultValue={params.get('booking') || bookings[0].id}
            >
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  #{b.id} · {b.name}
                </option>
              ))}
            </select>
          </label>
          <Field label="Subject" name="subject" />
          <label>
            What happened?
            <textarea
              className="form-control"
              name="text"
              maxLength={600}
              required
            />
          </label>
          <button className="btn btn-success">Submit complaint</button>
        </form>
      )}
      {!issues.length && (
        <Empty>
          There are no complaints. Complaints are linked to bookings.
        </Empty>
      )}
      {issues.map((c) => (
        <div key={c.id} className="panel mb-3">
          <Row
            title={c.subject}
            info={
              db.users.find((u) => u.id === c.userId).name +
              ' · ' +
              dateTime(c.time)
            }
          >
            <Status value={c.status} />
            <Link to={'/booking/' + c.bookingId}>Booking #{c.bookingId}</Link>
          </Row>
          <p className="mt-2">{c.text}</p>
          {c.answer && <p>Resolution · {c.answer}</p>}
          {admin && c.status === 'Open' && (
            <form onSubmit={(e) => resolve(e, c)}>
              <label>
                Resolution
                <textarea
                  name="answer"
                  className="form-control"
                  required
                  maxLength={400}
                />
              </label>
              <button className="btn btn-success">Resolve complaint</button>
            </form>
          )}
        </div>
      ))}
    </>
  )
}

export function Reviews() {
  const { user, db, update } = useApp()
  const admin = user.role === 'Admin'
  const list = admin ? db.reviews : providerReviews(db, user.id)
  function moderate(review) {
    update((data) => {
      data.reviews.find((r) => r.bookingId === review.bookingId).hidden =
        !review.hidden
    }, 'Review visibility updated')
  }
  return (
    <>
      <Title>Reviews</Title>
      {!list.length && <Empty />}
      {list.map((r) => (
        <Row
          key={r.bookingId}
          title={
            '★ ' +
            r.rating +
            ' · ' +
            db.bookings.find((b) => b.id === r.bookingId).name
          }
          info={r.text}
        >
          <Link to={'/booking/' + r.bookingId}>Booking #{r.bookingId}</Link>
          {admin && (
            <button
              className="btn btn-outline-secondary btn-sm"
              onClick={() => moderate(r)}
            >
              {r.hidden ? 'Show review' : 'Hide review'}
            </button>
          )}
        </Row>
      ))}
    </>
  )
}

export function Help() {
  return (
    <div className="panel narrow">
      <h2>Using Fixora</h2>
      <p>
        This classroom demo uses data in this browser. Please use sample details
        and images only.
      </p>
      <h3>How do I book?</h3>
      <p>
        Login as Aarav, open Services and choose Rohan. Send a request, switch
        to Rohan through Demo accounts and accept it in Jobs. Switch back to
        Aarav and pay from Bookings.
      </p>
      <h3>Can I cancel?</h3>
      <p>
        Cancel before work starts. For a paid booking, request a full refund on
        its details page. An admin can process it under Finance.
      </p>
      <h3>How do I start as a provider?</h3>
      <p>
        Register with a sample certificate, add a service and publish a time
        slot. The admin verifies your account in Users. Your offers then appear
        in Services.
      </p>
      <Link to="/login">Open demo accounts</Link>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { currentBookings, money, rating, total } from '../utils/helpers'
import { Title } from '../components/Common'
import { BookingList } from './Bookings'
import { downloadReport } from '../utils/report'
export default function Dashboard() {
  const { user, db } = useApp()
  const admin = user.role === 'Admin'
  const bookings = currentBookings(db, user)
  const profile = db.profiles.find((p) => p.userId === user.id)
  const earnings = db.payouts.filter((p) =>
    bookings.some((b) => b.id === p.bookingId),
  )
  const active = bookings.filter(
    (b) => !['Cancelled', 'Completed', 'Rejected'].includes(b.status),
  )
  const stats = admin
    ? [
        ['Bookings', bookings.length, '/bookings'],
        [
          'Pending verification',
          db.profiles.filter((p) => p.status === 'Pending').length,
          '/users',
        ],
        [
          'Payments received',
          money(total(db.payments.filter((p) => p.status === 'Success'))),
          '/finance',
        ],
        [
          'Open complaints',
          db.complaints.filter((c) => c.status === 'Open').length,
          '/complaints',
        ],
      ]
    : [
        [
          'Requests',
          bookings.filter((b) => b.status === 'Pending').length,
          '/bookings',
        ],
        [
          'Confirmed jobs',
          bookings.filter((b) => b.status === 'Confirmed').length,
          '/bookings',
        ],
        ['Earnings', money(total(earnings)), '/finance'],
        ['Rating', rating(db, user.id), '/reviews'],
      ]
  return (
    <>
      <Title
        action={
          admin && (
            <button
              className="btn btn-success btn-sm"
              onClick={() => downloadReport(db)}
            >
              Export report (CSV)
            </button>
          )
        }
      >
        {admin ? 'Admin dashboard' : 'Provider dashboard'}
      </Title>
      <p>Welcome, {user.name}</p>
      {profile && profile.status !== 'Verified' && (
        <div className="alert alert-warning">
          Verification {profile.status}. {profile.reason}{' '}
          <Link to="/profile">View profile</Link>
        </div>
      )}
      <div className="row g-3">
        {stats.map(([label, count, to]) => (
          <div key={label} className="col-6 col-md-3">
            <Link className="metric" to={to}>
              <span>{label}</span>
              <b>{count}</b>
            </Link>
          </div>
        ))}
      </div>
      <Title action={<Link to="/bookings">View all</Link>}>
        {admin ? 'Recent bookings' : 'Active jobs'}
      </Title>
      <BookingList items={(admin ? bookings : active).slice(0, 6)} />
    </>
  )
}

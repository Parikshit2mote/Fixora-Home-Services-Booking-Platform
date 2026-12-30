import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { fullAddress, dateTime, readImage, money } from '../../utils/helpers'
import {
  openSlots,
  requestBooking,
  availableOffers,
} from '../../services/marketplace'
import { ImageField, Empty, formValues } from '../../components/Common'
export default function Book() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { db, user, update, setMessage } = useApp()
  const navigate = useNavigate()
  const offer = db.offers.find((o) => o.id === id)
  const s = db.services.find((x) => x.id === offer?.serviceId && !x.paused)
  if (
    !s ||
    !availableOffers(db, s.id).length ||
    !availableOffers(db, s.id).includes(offer)
  )
    return <Empty>Offer unavailable</Empty>
  const slots = openSlots(db, offer.providerId, s.minutes).filter((x) =>
    x.start.startsWith(params.get('day') || ''),
  )
  const addresses = db.addresses.filter((a) => a.userId === user.id)
  async function submit(e) {
    e.preventDefault()
    const v = formValues(e.currentTarget)
    try {
      const photo = await readImage(v.photo)
      let number
      const ok = update((data) => {
        number = requestBooking(
          data,
          user.id,
          id,
          v.slot,
          v.address,
          v.notes,
          photo,
        )
      }, 'Request sent')
      if (ok) navigate('/booking/' + number)
    } catch (error) {
      setMessage(error.message)
    }
  }
  return (
    <form onSubmit={submit} className="panel narrow">
      <h2>Book {s.name}</h2>
      <p>
        {db.users.find((x) => x.id === offer.providerId).name} · {s.minutes} min
        · {money(offer.price)}
      </p>
      <label>
        Time slot
        <select name="slot" className="form-select" required>
          {slots.map((x) => (
            <option key={x.id} value={x.id}>
              {dateTime(x.start)}
            </option>
          ))}
        </select>
      </label>
      {!slots.length && (
        <p>
          No openings. <Link to="/services">Browse other services</Link>
        </p>
      )}
      {addresses.length > 0 && (
        <label>
          Address
          <select name="address" className="form-select" required>
            {addresses.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label} · {fullAddress(a)}
              </option>
            ))}
          </select>
        </label>
      )}
      <p>
        <Link
          to={'/addresses?offer=' + id + '&day=' + (params.get('day') || '')}
        >
          Add address
        </Link>
      </p>
      <label>
        Describe your issue
        <textarea name="notes" maxLength={500} className="form-control" />
      </label>
      <ImageField label="Optional problem photo" />
      <p className="small">
        Payment is available after acceptance. Cancel before work begins.
      </p>
      <button
        className="btn btn-success"
        disabled={!addresses.length || !slots.length}
      >
        Send booking request
      </button>
    </form>
  )
}

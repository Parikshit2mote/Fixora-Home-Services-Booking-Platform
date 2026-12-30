import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import {
  categories,
  dateTime,
  money,
  providerReviews,
  rating,
  searchText,
  serviceImage,
  today,
} from '../../utils/helpers'
import { openSlots, availableOffers } from '../../services/marketplace'
import { Title, Empty, Row } from '../../components/Common'
import ServiceCard from '../../components/ServiceCard'

function filteredOffers(db, service, params) {
  const query = params.get('q') || ''
  const category = params.get('category')
  const price = params.get('price')
  const location = params.get('area') || ''
  const day = params.get('day')
  if (category && service.category !== category) return []
  return availableOffers(db, service.id).filter((offer) => {
    const p = db.profiles.find((x) => x.userId === offer.providerId)
    const user = db.users.find((u) => u.id === p.userId)
    const searchable = [
      service.name,
      service.category,
      p.business,
      user.name,
    ].join(' ')
    if (
      !searchText(searchable, query) ||
      !searchText(p.city + ' ' + p.pin, location)
    )
      return false
    if (price && offer.price > Number(price)) return false
    if (params.get('rating') && !(Number(rating(db, user.id)) >= 4))
      return false
    return (
      !day ||
      openSlots(db, user.id, service.minutes).some((s) =>
        s.start.startsWith(day),
      )
    )
  })
}

export function Services({ saved = false }) {
  const { db, user } = useApp()
  const [params, setParams] = useSearchParams()
  function filter(e) {
    const next = new URLSearchParams(params)
    if (e.target.value) next.set(e.target.name, e.target.value)
    else next.delete(e.target.name)
    setParams(next, { replace: true })
  }
  const list = db.services.filter(
    (s) => !s.paused && (!saved || user.saved?.includes(s.id)),
  )
  const results = list
    .map((service) => ({
      service,
      offers: filteredOffers(db, service, params),
    }))
    .filter((row) => row.offers.length)
  return (
    <>
      <Title>{saved ? 'Saved services' : 'Find a service'}</Title>
      <div className="filters">
        <input
          className="form-control"
          type="search"
          placeholder="Service or provider"
          aria-label="Search"
          name="q"
          value={params.get('q') || ''}
          onChange={filter}
        />
        <select
          className="form-select"
          name="category"
          aria-label="Category"
          onChange={filter}
          value={params.get('category') || ''}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input
          className="form-control"
          placeholder="City or PIN"
          aria-label="City or PIN"
          name="area"
          value={params.get('area') || ''}
          onChange={filter}
        />
        <input
          className="form-control"
          type="number"
          min="1"
          placeholder="Max ₹"
          aria-label="Maximum price"
          name="price"
          value={params.get('price') || ''}
          onChange={filter}
        />
        <input
          className="form-control"
          type="date"
          name="day"
          aria-label="Availability"
          min={today()}
          value={params.get('day') || ''}
          onChange={filter}
        />
        <select
          className="form-select"
          name="rating"
          aria-label="Rating"
          value={params.get('rating') || ''}
          onChange={filter}
        >
          <option value="">Any rating</option>
          <option value="4">4 stars and up</option>
        </select>
        <button
          className="btn btn-outline-secondary"
          onClick={() => setParams({})}
        >
          Clear
        </button>
      </div>
      {!results.length && (
        <Empty>
          {saved
            ? 'No saved offers found. Use the heart on a service card.'
            : 'No matching service providers. Try clearing your filters.'}
        </Empty>
      )}
      <div className="row g-3">
        {results.map(({ service, offers }) => (
          <ServiceCard
            key={service.id}
            service={service}
            offer={offers[0]}
            filters={'?' + params.toString()}
          />
        ))}
      </div>
    </>
  )
}

export function ServiceDetails() {
  const { db, user } = useApp()
  const { id } = useParams()
  const [params] = useSearchParams()
  const s = db.services.find((x) => x.id === id && !x.paused)
  if (!s) return <Empty>Service unavailable</Empty>
  const offers = filteredOffers(db, s, params)
  const day = params.get('day') || ''
  return (
    <>
      <Link to={'/services?' + params.toString()}>Back to services</Link>
      <Title>{s.name}</Title>
      <div className="row g-4">
        <div className="col-md-5">
          <img
            src={serviceImage(s.category)}
            alt=""
            className="service-image"
          />
          <h3 className="mt-3">
            {s.category} · {s.minutes} minutes
          </h3>
          <p>{s.description} Materials and spare parts are extra.</p>
        </div>
        <div className="col-md-7">
          <h3>Choose a professional</h3>
          {!offers.length && <Empty>No matching offers.</Empty>}
          {offers.map((o) => {
            const p = db.profiles.find((x) => x.userId === o.providerId)
            const person = db.users.find((u) => u.id === o.providerId)
            const slots = openSlots(db, o.providerId, s.minutes).filter((x) =>
              x.start.startsWith(day),
            )
            return (
              <div className="panel mb-3" key={o.id}>
                <div className="title-row mt-0">
                  <h3>{person.name}</h3>
                  <b>{money(o.price)}</b>
                </div>
                <p>
                  {p.business} · {p.city} {p.pin}
                  <br />
                  {p.years} years · Verified · ★ {rating(db, person.id)}
                </p>
                <p>
                  {slots.length
                    ? 'Next slot · ' + dateTime(slots[0].start)
                    : 'No upcoming slots'}
                </p>
                <div className="actions">
                  <Link to={'/provider/' + person.id}>View profile</Link>
                  {slots.length > 0 && (
                    <Link
                      className="btn btn-success btn-sm"
                      to={user ? '/book/' + o.id + '?day=' + day : '/login'}
                    >
                      {user ? 'Book now' : 'Login to book'}
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}
export function ProviderDetails() {
  const { id } = useParams()
  const { db } = useApp()
  const p = db.profiles.find((x) => x.userId === id && x.status === 'Verified')
  const person = db.users.find((x) => x.id === id && !x.disabled)
  if (!p || !person) return <Empty>Provider unavailable</Empty>
  const reviews = providerReviews(db, id)
  return (
    <>
      <Title>{person.name}</Title>
      <div className="panel">
        <h3>{p.business} · Verified</h3>
        <p>{p.bio}</p>
        <p>
          {p.years} years · {p.city}, {p.pin} · ★ {rating(db, id)}
        </p>
      </div>
      <Title>Services</Title>
      {db.offers
        .filter((o) => o.providerId === id && !o.paused)
        .map((o) => {
          const s = db.services.find((x) => x.id === o.serviceId)
          return (
            !s.paused && (
              <Row key={o.id} title={s.name} info={money(o.price)}>
                <Link to={'/service/' + s.id}>View service</Link>
              </Row>
            )
          )
        })}
      <Title>Customer reviews</Title>
      {!reviews.length && <Empty />}
      {reviews.map((r) => (
        <Row key={r.bookingId} title={'★ ' + r.rating} info={r.text} />
      ))}
    </>
  )
}

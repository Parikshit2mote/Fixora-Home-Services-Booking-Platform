import { Link, useNavigate } from 'react-router-dom'
import { Heart, Star } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { money, serviceImage, rating } from '../utils/helpers'
export default function ServiceCard({ service, offer, filters = '' }) {
  const { user, db, update } = useApp()
  const navigate = useNavigate()
  const saved = user?.saved?.includes(service.id)
  function toggle() {
    if (!user) return navigate('/login')
    update(
      (data) => {
        const u = data.users.find((x) => x.id === user.id)
        const ids = u.saved || []
        u.saved = saved
          ? ids.filter((x) => x !== service.id)
          : [...ids, service.id]
      },
      saved ? 'Removed from saved' : 'Service saved',
    )
  }
  return (
    <div className="col-12 col-sm-6 col-lg-3">
      <article className="service-card">
        <img src={serviceImage(service.category)} alt="" />
        <button
          className="heart"
          aria-label={'Save ' + service.name}
          aria-pressed={!!saved}
          onClick={toggle}
        >
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <div className="p-3">
          <h3>{service.name}</h3>
          <div className="small text-secondary">
            <Star size={15} color="#b8750d" fill="#f3b539" />{' '}
            {rating(db, offer.providerId)} · {service.minutes} min
          </div>
          <div className="title-row mt-3 mb-0">
            <b>From {money(offer.price)}</b>
            <Link to={'/service/' + service.id + filters}>View details</Link>
          </div>
        </div>
      </article>
    </div>
  )
}

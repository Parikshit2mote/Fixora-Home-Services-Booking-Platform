import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BrushCleaning,
  AirVent,
  Droplets,
  Zap,
  Hammer,
  PaintRoller,
  Search,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { categories, searchText } from '../../utils/helpers'
import { availableOffers } from '../../services/marketplace'
import { Empty, Title } from '../../components/Common'
import ServiceCard from '../../components/ServiceCard'

const icons = [BrushCleaning, AirVent, Droplets, Zap, Hammer, PaintRoller]
export default function HomePage() {
  const { db } = useApp()
  const [query, setQuery] = useState('')
  const list = db.services.filter(
    (s) => !s.paused && availableOffers(db, s.id).length > 0,
  )
  const matches = list.filter((s) =>
    searchText(s.category + ' ' + s.name, query),
  )
  const visible = query.trim() ? matches : matches.slice(0, 4)
  return (
    <>
      <section className="intro">
        <div>
          <h1>Home services, made simple.</h1>
          <p>Find a professional and choose a time that works for you.</p>
          <form
            className="input-group"
            onSubmit={(e) => {
              e.preventDefault()
              document.getElementById('results').focus()
            }}
          >
            <input
              type="search"
              aria-label="Search services"
              className="form-control"
              placeholder="Try plumbing or AC repair"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="btn btn-success">
              <Search size={16} /> Search
            </button>
          </form>
        </div>
        <img alt="" src="./images/technician.webp" />
      </section>
      <Title>Explore categories</Title>
      <div className="row g-2">
        {categories.map((category, i) => {
          const Icon = icons[i]
          return (
            <div className="col-6 col-md-4 col-lg-2" key={category}>
              <Link
                className="category"
                to={'/services?category=' + encodeURIComponent(category)}
              >
                <Icon size={22} />
                {category}
              </Link>
            </div>
          )
        })}
      </div>
      <section id="results" tabIndex={-1}>
        <Title
          action={
            <Link to={'/services?q=' + encodeURIComponent(query)}>
              View all services
            </Link>
          }
        >
          {query.trim() ? 'Search results' : 'Popular services'}
        </Title>
        <div className="row g-3">
          {visible.map((s) => (
            <ServiceCard
              key={s.id}
              service={s}
              offer={availableOffers(db, s.id)[0]}
            />
          ))}
        </div>
        {!visible.length && (
          <Empty>Try another service name or browse the categories.</Empty>
        )}
      </section>
    </>
  )
}

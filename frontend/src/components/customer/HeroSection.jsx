import { Search, ShieldCheck, BadgeCheck } from 'lucide-react'

import './HeroSection.css'

function HeroSection({ query, onQueryChange }) {

  function handleSubmit(event) {
    event.preventDefault()

    document.getElementById('services').focus()
  }

  return (
    <section className="fixora-hero">

      <div className="hero-copy">

        <h1>
          Home services,
          <br />
          <span>made simple.</span>
        </h1>

        <p>
          Book trusted professionals for every home need.
        </p>

        <form
          className="hero-search"
          role="search"
          onSubmit={handleSubmit}
        >

          <Search size={20} aria-hidden="true" />

          <input
            type="search"
            aria-label="Search home services"
            placeholder="Try plumbing or AC repair"
            value={query}
            onChange={event =>
              onQueryChange(event.target.value)
            }
          />

          <button type="submit">
            Search
          </button>

        </form>

        <div className="hero-trust">

          <span>
            <ShieldCheck size={18} />
            Verified pros
          </span>

          <span>
            <BadgeCheck size={18} />
            Transparent pricing
          </span>

        </div>

      </div>

    </section>
  )
}

export default HeroSection
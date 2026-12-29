import { useState } from 'react'
import CategoryCard from '../../components/customer/CategoryCard'
import HeroSection from '../../components/customer/HeroSection'

import { categories } from '../../mocks/categories'

function HomePage() {

  const [query, setQuery] = useState('')

  const term = query.trim().toLowerCase()

  const matches = categories.filter(category =>
    category.name.toLowerCase().includes(term) ||
    category.example.toLowerCase().includes(term)
  )

  return (
    <main id="home" className="container">

      <HeroSection
        query={query}
        onQueryChange={setQuery}
      />

      <section
        id="services"
        tabIndex={-1}
        className="my-5"
        aria-labelledby="category-title"
      >

        <h2 id="category-title">
          Explore categories
        </h2>

        <p role="status">
          {matches.length === 0
          ? 'No matches. Try plumbing or painting.'
          : 'Categories found — ' + matches.length}
        </p>

        {term && (
          <button
            className="btn btn-outline-success mb-3"
            onClick={() => setQuery('')}
          >
            Clear search
          </button>
        )}

        <div className="row g-3">

  {matches.map(category => (

    <div
      className="col-6 col-sm-4 col-md-4 col-lg-2"
      key={category.id}
    >

      <CategoryCard category={category} />

    </div>

  ))}

</div>

      </section>

    </main>
  )
}

export default HomePage
import './CategoryCard.css'

function CategoryCard({ category }) {

  const {
    name,
    example,
    icon: Icon,
    color,
    backgroundColor
  } = category

  return (
    <details className="category-card">

      <summary className="category-summary">

        <div
          className="category-icon"
          style={{
            backgroundColor: backgroundColor,
            color: color
          }}
        >
          <Icon size={30} strokeWidth={1.8} />
        </div>

        <span className="category-name">
          {name}
        </span>

      </summary>

      <p className="category-description">
        {example}
      </p>

    </details>
  )
}

export default CategoryCard
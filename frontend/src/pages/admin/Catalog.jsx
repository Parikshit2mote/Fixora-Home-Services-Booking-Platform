import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { categories, money, id } from '../../utils/helpers'
import { Title, Status, Row, Field, formValues } from '../../components/Common'
export default function Catalog() {
  const { db, update } = useApp()
  const [edit, setEdit] = useState(null)
  function save(e) {
    e.preventDefault()
    const v = formValues(e.currentTarget)
    v.minutes = Number(v.minutes)
    v.price = Number(v.price)
    const ok = update((data) => {
      if (!v.name || !v.description)
        throw Error('Please enter a name and description.')
      if (
        data.services.some(
          (s) =>
            s.id !== edit?.id &&
            s.category === v.category &&
            s.name.toLowerCase() === v.name.toLowerCase(),
        )
      )
        throw Error('This service already exists.')
      if (edit?.id)
        Object.assign(
          data.services.find((x) => x.id === edit.id),
          v,
        )
      else data.services.push({ ...v, id: id() })
    }, 'Catalog updated')
    if (ok) setEdit(null)
  }
  return (
    <>
      <Title
        action={
          <button className="btn btn-success" onClick={() => setEdit({})}>
            Add service
          </button>
        }
      >
        Service catalog
      </Title>
      {edit && (
        <form key={edit.id || 'new'} className="panel mb-3" onSubmit={save}>
          <h3>{edit.id ? 'Edit service' : 'New service'}</h3>
          <Field name="name" label="Service name" value={edit.name} />
          <label>
            Category
            <select
              name="category"
              className="form-select"
              defaultValue={edit.category}
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <Field
            name="price"
            label="Suggested base price (₹)"
            type="number"
            min="1"
            max="1000000"
            value={edit.price}
          />
          <Field
            name="minutes"
            label="Duration in minutes"
            type="number"
            min="15"
            max="720"
            value={edit.minutes}
          />
          <label>
            Description
            <textarea
              name="description"
              maxLength={500}
              required
              className="form-control"
              defaultValue={edit.description}
            />
          </label>
          <button className="btn btn-success">Save service</button>{' '}
          <button
            className="btn btn-light"
            type="button"
            onClick={() => setEdit(null)}
          >
            Cancel
          </button>
        </form>
      )}
      <p>
        Customers see active services once a verified provider adds an offer.
      </p>
      {db.services.map((s) => (
        <Row
          key={s.id}
          title={s.name}
          info={s.category + ' · ' + s.minutes + ' min · ' + money(s.price)}
        >
          <Status value={s.paused ? 'Paused' : 'Active'} />
          <button
            className="link-button"
            onClick={() => {
              setEdit(s)
              window.scrollTo(0, 0)
            }}
          >
            Edit
          </button>
          <button
            className="link-button"
            onClick={() =>
              update((data) => {
                data.services.find((x) => x.id === s.id).paused = !s.paused
              })
            }
          >
            {s.paused ? 'Activate' : 'Pause'}
          </button>
        </Row>
      ))}
    </>
  )
}

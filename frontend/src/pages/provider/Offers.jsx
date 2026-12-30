import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { id, money } from '../../utils/helpers'
import {
  Title,
  Row,
  Status,
  Field,
  Empty,
  formValues,
} from '../../components/Common'
export default function Offers() {
  const { db, user, update } = useApp()
  const [edit, setEdit] = useState(null)
  const offers = db.offers.filter((o) => o.providerId === user.id)
  const choices = db.services.filter(
    (s) => !s.paused && !offers.some((o) => o.serviceId === s.id),
  )
  function submit(e) {
    e.preventDefault()
    const v = formValues(e.currentTarget)
    if (
      update((data) => {
        if (edit)
          data.offers.find((o) => o.id === edit.id).price = Number(v.price)
        else
          data.offers.push({
            id: id(),
            providerId: user.id,
            serviceId: v.serviceId,
            price: Number(v.price),
          })
      }, 'Offer saved')
    ) {
      setEdit(null)
      e.currentTarget.reset()
    }
  }
  function toggle(offer) {
    update((data) => {
      data.offers.find((o) => o.id === offer.id).paused = !offer.paused
    })
  }
  return (
    <>
      <Title>My services</Title>
      <p>
        Only verified providers appear in search. Updated prices apply to new
        requests.
      </p>
      {(edit || choices.length > 0) && (
        <form className="panel" key={edit?.id || 'new'} onSubmit={submit}>
          {edit ? (
            <h3>
              Edit price ·{' '}
              {db.services.find((s) => s.id === edit.serviceId).name}
            </h3>
          ) : (
            <label>
              Choose service
              <select className="form-select" name="serviceId" required>
                {choices.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} · Base {money(s.price)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Field
            name="price"
            label="Your price in ₹"
            type="number"
            min="1"
            max="1000000"
            value={edit?.price}
          />
          <button className="btn btn-success">
            {edit ? 'Save price' : 'Add service'}
          </button>
          {edit && (
            <button
              className="btn btn-light"
              type="button"
              onClick={() => setEdit(null)}
            >
              Cancel
            </button>
          )}
        </form>
      )}
      {!offers.length && <Empty>No services added yet.</Empty>}
      {offers.map((o) => {
        const s = db.services.find((s) => s.id === o.serviceId)
        return (
          <Row
            key={o.id}
            title={s.name}
            info={money(o.price) + ' · ' + s.minutes + ' min'}
          >
            <Status value={o.paused || s.paused ? 'Paused' : 'Active'} />
            <button
              className="link-button"
              onClick={() => {
                setEdit(o)
                window.scrollTo(0, 0)
              }}
            >
              Edit price
            </button>
            {s.paused ? (
              'Paused by admin'
            ) : (
              <button className="link-button" onClick={() => toggle(o)}>
                {o.paused ? 'Activate' : 'Pause'}
              </button>
            )}
          </Row>
        )
      })}
    </>
  )
}

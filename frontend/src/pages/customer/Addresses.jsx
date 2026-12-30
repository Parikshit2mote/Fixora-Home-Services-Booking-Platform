import { useState } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { Title, Row, Empty, Field, formValues } from '../../components/Common'
import { id, fullAddress } from '../../utils/helpers'
export default function Addresses() {
  const { db, user, update } = useApp()
  const [editing, setEditing] = useState(null)
  const [params] = useSearchParams()
  const back =
    params.get('offer') &&
    params.get('offer') + '?day=' + (params.get('day') || '')
  const navigate = useNavigate()
  const addresses = db.addresses.filter((a) => a.userId === user.id)
  function save(event) {
    event.preventDefault()
    const values = formValues(event.currentTarget)
    const saved = update((data) => {
      if (!values.line || !values.city || !values.state || !values.label)
        throw Error('Complete your address.')
      if (editing)
        Object.assign(
          data.addresses.find((a) => a.id === editing.id),
          values,
        )
      else data.addresses.unshift({ ...values, id: id(), userId: user.id })
    }, 'Address saved')
    if (saved) {
      event.currentTarget.reset()
      setEditing(null)
      if (back) navigate('/book/' + back)
    }
  }
  function remove(a) {
    if (window.confirm('Remove this saved address?')) {
      update((data) => {
        data.addresses = data.addresses.filter((item) => item.id !== a.id)
      }, 'Address removed')
      setEditing(null)
    }
  }
  return (
    <>
      <Title>My addresses</Title>
      <div className="row g-4">
        <div className="col-lg-7">
          <div className="panel">
            {addresses.length === 0 && <Empty>No saved addresses yet.</Empty>}
            {addresses.map((a, i) => (
              <Row
                key={a.id}
                title={a.label + (i === 0 ? ' (default)' : '')}
                info={fullAddress(a)}
              >
                {i > 0 && (
                  <button
                    className="link-button"
                    onClick={() =>
                      update((data) => {
                        data.addresses = [
                          a,
                          ...data.addresses.filter((x) => x.id !== a.id),
                        ]
                      })
                    }
                  >
                    Set default
                  </button>
                )}
                <button className="link-button" onClick={() => setEditing(a)}>
                  Edit
                </button>
                <button
                  className="link-button text-danger"
                  onClick={() => remove(a)}
                >
                  Remove
                </button>
              </Row>
            ))}
            {back && <Link to={'/book/' + back}>Back to booking</Link>}
          </div>
        </div>
        <div className="col-lg-5">
          <form className="panel" key={editing?.id || 'new'} onSubmit={save}>
            <h3>{editing ? 'Edit address' : 'Add address'}</h3>
            <Field
              label="Label"
              name="label"
              value={editing?.label || 'Home'}
            />
            <Field
              label="House, building and street"
              name="line"
              value={editing?.line}
            />
            <Field
              label="Landmark (optional)"
              name="landmark"
              value={editing?.landmark}
              required={false}
            />
            <Field label="City" name="city" value={editing?.city} />
            <Field label="State" name="state" value={editing?.state} />
            <Field
              label="PIN code"
              name="pin"
              pattern="[1-9][0-9]{5}"
              title="6 digit PIN"
              value={editing?.pin}
            />
            <button className="btn btn-success">Save address</button>
            {editing && (
              <button
                className="btn btn-light"
                type="button"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
            )}
          </form>
        </div>
      </div>
    </>
  )
}

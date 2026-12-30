import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { Title, Status, Row, Empty, formValues } from '../../components/Common'
import { notify } from '../../services/marketplace'
import { searchText } from '../../utils/helpers'

export default function Users() {
  const { db, update } = useApp()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState('')
  const results = db.users.filter((u) => {
    const p = db.profiles.find((x) => x.userId === u.id)
    const matches = searchText(
      [u.name, u.email, u.phone, p?.business].join(' '),
      query,
    )
    if (filter === 'Pending') return matches && p?.status === 'Pending'
    if (filter === 'Suspended') return matches && u.disabled
    return matches && (!filter || u.role === filter)
  })
  function toggle(user) {
    if (
      !window.confirm(
        (user.disabled ? 'Reactivate ' : 'Suspend ') + user.name + '?',
      )
    )
      return
    update((data) => {
      const account = data.users.find((x) => x.id === user.id)
      account.disabled = !account.disabled
      notify(
        data,
        user.id,
        account.disabled ? 'Account suspended' : 'Your account is active again',
      )
    }, 'Account updated')
  }
  function review(e, u) {
    e.preventDefault()
    const { decision, reason } = formValues(e.currentTarget)
    const saved = update((data) => {
      if (decision === 'Rejected' && !reason)
        throw Error('Give the provider a reason for rejection.')
      const p = data.profiles.find((x) => x.userId === u.id)
      p.status = decision
      p.reason = reason
      notify(data, u.id, 'Verification ' + decision + '. ' + reason)
    }, 'Verification decision saved')
    if (saved) setSelected('')
  }
  return (
    <>
      <Title>Users and verification</Title>
      <div className="filters">
        <input
          type="search"
          placeholder="Search users"
          aria-label="Search users"
          className="form-control"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="form-select"
          aria-label="Account filter"
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All accounts</option>
          {['Customer', 'Provider', 'Admin', 'Pending', 'Suspended'].map(
            (v) => (
              <option key={v}>{v}</option>
            ),
          )}
        </select>
      </div>
      {!results.length && <Empty />}
      {results.map((u) => {
        const p = db.profiles.find((x) => x.userId === u.id)
        return (
          <div key={u.id}>
            <Row
              title={u.name + ' · ' + u.role}
              info={u.email + ' · ' + u.phone}
            >
              {u.disabled && <Status value="Suspended" />}
              {p && (
                <>
                  <Status value={p.status} />
                  <button
                    className="btn btn-sm btn-outline-success"
                    onClick={() => setSelected(selected === u.id ? '' : u.id)}
                  >
                    {selected === u.id ? 'Close' : 'Review'}
                  </button>
                </>
              )}
              {u.role !== 'Admin' && (
                <button className="link-button" onClick={() => toggle(u)}>
                  {u.disabled ? 'Reactivate' : 'Suspend'}
                </button>
              )}
            </Row>
            {p && selected === u.id && (
              <form className="panel" onSubmit={(e) => review(e, u)}>
                <h3>
                  {p.business} · {p.years} years
                </h3>
                <p>
                  {p.city} {p.pin} · {p.bio}
                </p>
                {p.document ? (
                  <img
                    className="sample-image"
                    src={p.document}
                    alt="Verification document"
                  />
                ) : (
                  <p className="alert alert-light border">
                    Sample trade certificate · {u.name} · FX-{u.id}
                  </p>
                )}
                <label>
                  Decision
                  <select name="decision" className="form-select">
                    <option value="Verified">Approve</option>
                    <option value="Rejected">Reject</option>
                  </select>
                </label>
                <label>
                  Notes for provider
                  <textarea
                    name="reason"
                    maxLength={400}
                    className="form-control"
                  />
                </label>
                <button className="btn btn-success">Save decision</button>
              </form>
            )}
          </div>
        )
      })}
    </>
  )
}

import { useApp } from '../../context/AppContext'
import { addSlot, isFree } from '../../services/marketplace'
import { today, dateTime } from '../../utils/helpers'
import {
  Empty,
  Title,
  Row,
  Status,
  Field,
  formValues,
} from '../../components/Common'
export default function Availability() {
  const { user, db, update } = useApp()
  const slots = db.slots
    .filter((s) => s.providerId === user.id && Date.parse(s.start) > Date.now())
    .sort((a, b) => a.start.localeCompare(b.start))
  function submit(e) {
    e.preventDefault()
    const { start, minutes } = formValues(e.currentTarget)
    if (
      update(
        (data) => addSlot(data, user.id, start, Number(minutes)),
        'Slot published',
      )
    )
      e.currentTarget.reset()
  }
  function toggle(slot) {
    update((data) => {
      data.slots.find((s) => s.id === slot.id).blocked = !slot.blocked
    })
  }
  return (
    <>
      <Title>Availability</Title>
      <div className="row g-4">
        <div className="col-md-5">
          <form onSubmit={submit} className="panel">
            <h3>Add a time slot</h3>
            <Field
              label="Start"
              name="start"
              type="datetime-local"
              min={today() + 'T00:00'}
            />
            <Field
              name="minutes"
              label="Duration in minutes"
              type="number"
              min="15"
              max="720"
              value={120}
            />
            <p className="small">
              Choose enough time for the service. Each slot holds one booking.
            </p>
            <button className="btn btn-success">Add slot</button>
          </form>
        </div>
        <div className="col-md-7">
          {!slots.length && <Empty>No upcoming slots.</Empty>}
          {slots.map((s) => (
            <Row key={s.id} title={dateTime(s.start)} info={s.minutes + ' min'}>
              {s.blocked || isFree(db, s) ? (
                <button
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => toggle(s)}
                >
                  {s.blocked ? 'Reopen' : 'Block'}
                </button>
              ) : (
                <Status value="Booked" />
              )}
            </Row>
          ))}
        </div>
      </div>
    </>
  )
}

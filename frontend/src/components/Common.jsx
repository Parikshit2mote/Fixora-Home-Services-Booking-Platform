export function Title({ children, action }) {
  return (
    <div className="title-row">
      <h2>{children}</h2>
      {action}
    </div>
  )
}
export function Status({ value }) {
  let color = 'success'
  if (['Pending', 'Open', 'Accepted'].includes(value)) color = 'warning'
  if (
    [
      'Cancelled',
      'Failed',
      'Rejected',
      'Suspended',
      'Paused',
      'Hidden',
    ].includes(value)
  )
    color = 'danger'
  return <span className={'badge text-bg-' + color}>{value}</span>
}
export function Empty({ children = 'No records found.' }) {
  return <p className="empty">{children}</p>
}
export function Row({ title, info, children }) {
  return (
    <div className="data-row">
      <div className="row-text">
        <strong>{title}</strong>
        <div className="text-secondary small">{info}</div>
      </div>
      <div className="actions">{children}</div>
    </div>
  )
}
export function Field({
  label,
  name,
  type = 'text',
  value,
  required = true,
  ...extra
}) {
  return (
    <label className="form-label">
      {label}
      <input
        name={name}
        type={type}
        defaultValue={value}
        className="form-control"
        required={required}
        maxLength={100}
        {...extra}
      />
    </label>
  )
}
export function ImageField({ label, required = false }) {
  return (
    <Field
      label={label + ' (sample JPG, PNG or WebP under 500 KB)'}
      name="photo"
      type="file"
      accept="image/jpeg,image/png,image/webp"
      required={required}
    />
  )
}
export function formValues(form) {
  const values = Object.fromEntries(new FormData(form))
  for (const key in values) {
    if (typeof values[key] === 'string' && key !== 'password')
      values[key] = values[key].trim()
  }
  return values
}

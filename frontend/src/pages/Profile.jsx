import { useApp } from '../context/AppContext'
import { AccountFields, ProfessionalFields } from './Auth'
import { readImage } from '../utils/helpers'
import { formValues, Status } from '../components/Common'
import { notify } from '../services/marketplace'
export default function Profile() {
  const { db, user, update, setMessage } = useApp()
  const profile = db.profiles.find((p) => p.userId === user.id)
  async function save(e) {
    e.preventDefault()
    const form = e.currentTarget
    const { name, email, phone, photo, ...details } = formValues(form)
    try {
      const document = await readImage(photo)
      const saved = update((data) => {
        if (!name || (profile && (!details.business || !details.city)))
          throw Error('Please fill all required fields.')
        if (
          data.users.some(
            (u) =>
              u.id !== user.id &&
              (u.email.toLowerCase() === email.toLowerCase() ||
                u.phone === phone),
          )
        )
          throw Error('Email or phone already in use.')
        Object.assign(
          data.users.find((u) => u.id === user.id),
          { name, email, phone },
        )
        if (profile) {
          const p = data.profiles.find((p) => p.userId === user.id)
          const recheck =
            document ||
            p.business !== details.business ||
            p.status === 'Rejected'
          Object.assign(p, details)
          if (document) p.document = document
          if (recheck) {
            p.status = 'Pending'
            p.reason = ''
            notify(data, 'a1', name + ' requested verification.')
          }
        }
      }, 'Profile saved')
      if (saved && photo) form.elements.photo.value = ''
    } catch (error) {
      setMessage(error.message)
    }
  }
  return (
    <form className="panel narrow" onSubmit={save}>
      <h2>My profile</h2>
      <p>{user.role}</p>
      <AccountFields user={user} />
      {profile && (
        <>
          <h3>Professional profile</h3>
          <Status value={profile.status} />
          <p>{profile.reason}</p>
          <p className="small">
            Changing the business name or document requires a new review. Use a
            sample image only.
          </p>
          <ProfessionalFields profile={profile} />
        </>
      )}
      <button className="btn btn-success">
        {profile?.status === 'Rejected'
          ? 'Resubmit for review'
          : 'Save profile'}
      </button>
    </form>
  )
}

import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Bell, House, Menu } from 'lucide-react'
import { useApp } from '../context/AppContext'

const guest = [
  ['/', 'Home'],
  ['/services', 'Services'],
]
const links = {
  Customer: [
    ...guest,
    ['/bookings', 'My bookings'],
    ['/saved', 'Saved'],
    ['/addresses', 'Addresses'],
    ['/finance', 'Payments'],
    ['/complaints', 'Help'],
  ],
  Provider: [
    ['/', 'Dashboard'],
    ['/bookings', 'Jobs'],
    ['/offers', 'My services'],
    ['/slots', 'Availability'],
    ['/finance', 'Earnings'],
    ['/reviews', 'Reviews'],
    ['/complaints', 'Help'],
  ],
  Admin: [
    ['/', 'Dashboard'],
    ['/users', 'Users'],
    ['/catalog', 'Catalog'],
    ['/bookings', 'Bookings'],
    ['/finance', 'Finance'],
    ['/complaints', 'Complaints'],
    ['/reviews', 'Reviews'],
  ],
}
function Navbar() {
  const { db, user, logout } = useApp()
  const [open, setOpen] = useState(false)
  const menu = user ? links[user.role] : guest
  const count = db.notifications.filter(
    (n) => n.userId === user?.id && !n.read,
  ).length
  return (
    <header>
      <div className="container topbar">
        <Link className="brand" to="/">
          <House size={24} /> Fixora
        </Link>
        <button
          className="btn btn-light d-lg-none"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Menu"
        >
          <Menu />
        </button>
        <nav
          className={open ? 'main-nav expanded' : 'main-nav'}
          onClick={() => setOpen(false)}
        >
          {menu.map(([path, label]) => (
            <NavLink key={path} to={path} end>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="actions ms-auto">
          {user ? (
            <>
              <Link to="/notifications" aria-label="Notifications">
                <Bell size={18} /> {count > 0 && <b>{count}</b>}
              </Link>
              <Link to="/profile">{user.name.split(' ')[0]}</Link>
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={logout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link className="btn btn-success btn-sm" to="/register">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
export default Navbar

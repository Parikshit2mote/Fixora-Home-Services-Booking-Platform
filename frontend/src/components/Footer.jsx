import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
export default function Footer() {
  const { user } = useApp()
  return (
    <footer>
      <div className="container d-flex justify-content-between flex-wrap gap-2">
        <span>© {new Date().getFullYear()} Fixora · Home services</span>
        <span>
          {user?.role} {user && ' · '}
          <Link to="/login">Demo accounts</Link> · <Link to="/help">Help</Link>
        </span>
      </div>
    </footer>
  )
}

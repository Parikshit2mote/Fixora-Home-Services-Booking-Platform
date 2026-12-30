import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { initialData } from '../mocks/sampleData'

const AppContext = createContext(null)
const key = 'fixora.classroom.v1'

function loadData() {
  const saved = localStorage.getItem(key)
  if (saved) return JSON.parse(saved)
  const data = initialData()
  localStorage.setItem(key, JSON.stringify(data))
  return data
}
export function AppProvider({ children }) {
  const [db, setDb] = useState(loadData)
  const [userId, setUserId] = useState(() =>
    sessionStorage.getItem('fixora.user'),
  )
  const [message, setMessage] = useState('')
  const navigate = useNavigate()
  const user = db.users.find((u) => u.id === userId && !u.disabled)
  useEffect(() => {
    function sync(event) {
      if (event.key === key) setDb(loadData())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 4500)
    return () => clearTimeout(timer)
  }, [message])

  // Edit a copy. Only show the change after it has been saved.
  function update(edit, info = 'Saved') {
    try {
      const next = loadData()
      edit(next)
      localStorage.setItem(key, JSON.stringify(next))
      setDb(next)
      setMessage(info)
      return true
    } catch (error) {
      setMessage(
        error.name === 'QuotaExceededError'
          ? 'Storage full. Try a smaller sample image.'
          : error.message,
      )
      return false
    }
  }
  function login(id) {
    setMessage('')
    sessionStorage.setItem('fixora.user', id)
    setUserId(id)
    navigate('/')
  }
  function logout() {
    sessionStorage.removeItem('fixora.user')
    setUserId(null)
    navigate('/login')
  }
  function reset() {
    if (
      !window.confirm(
        'Remove all local changes and restore the example accounts?',
      )
    )
      return
    const data = initialData()
    localStorage.setItem(key, JSON.stringify(data))
    setDb(data)
    logout()
  }
  return (
    <AppContext.Provider
      value={{ db, user, update, login, logout, reset, setMessage }}
    >
      {message && (
        <div className="app-message" role="status">
          {message}
          <button aria-label="Close message" onClick={() => setMessage('')}>
            ×
          </button>
        </div>
      )}
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}

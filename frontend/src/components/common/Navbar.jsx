import { useState } from 'react'

import {
  House,
  Menu,
  X,
  UserRound
} from 'lucide-react'

import './Navbar.css'

function Navbar() {

  const [isMenuOpen, setIsMenuOpen] = useState(false)

  function toggleMenu() {
    setIsMenuOpen(!isMenuOpen)
  }

  return (
    <header className="fixora-header">

      <nav className="container fixora-navbar">

        <a href="#home" className="fixora-logo">

          <div className="logo-icon">
            <House size={24} />
          </div>

          <span>Fixora</span>

        </a>

        <ul
          id="navigation-menu"
          className={`fixora-nav-links ${
            isMenuOpen ? 'menu-open' : ''
          }`}
        >

          <li>
            <a href="#home">Home</a>
          </li>

          <li>
            <a href="#services">Services</a>
          </li>

        </ul>

        <div className="navbar-actions">

          <button
            type="button"
            className="login-button"
            disabled
          >
            <UserRound size={18} />
            Login
          </button>

          <button
            type="button"
            className="menu-button"
            onClick={toggleMenu}
            aria-label="Toggle navigation"
            aria-expanded={isMenuOpen}
            aria-controls="navigation-menu"
          >
            {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>

        </div>

      </nav>

    </header>
  )
}

export default Navbar
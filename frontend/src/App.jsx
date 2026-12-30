import { useEffect } from 'react'
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { useApp } from './context/AppContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { Login, Register, Reset } from './pages/Auth'
import Profile from './pages/Profile'
import { Notifications, Complaints, Reviews, Help } from './pages/Support'
import { Bookings, BookingDetails } from './pages/Bookings'
import Finance from './pages/Finance'
import Dashboard from './pages/Dashboard'
import HomePage from './pages/customer/HomePage'
import Addresses from './pages/customer/Addresses'
import {
  Services,
  ServiceDetails,
  ProviderDetails,
} from './pages/customer/Services'
import Book from './pages/customer/Book'
import { Checkout, PaymentResult } from './pages/customer/Checkout'
import Offers from './pages/provider/Offers'
import Availability from './pages/provider/Availability'
import Catalog from './pages/admin/Catalog'
import Users from './pages/admin/Users'

// This restricts navigation in the demo. The real API will also check permissions.
function Protected({ role, children }) {
  const { user } = useApp()
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/unauthorized" replace />
  return children
}

export default function App() {
  const { user } = useApp()
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  const isCustomer = !user || user.role === 'Customer'
  return (
    <>
      <Navbar />
      <main className="container page" key={user?.id || 'guest'}>
        <Routes>
          <Route path="/" element={isCustomer ? <HomePage /> : <Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/reset" element={<Reset />} />
          <Route path="/help" element={<Help />} />
          <Route
            path="/profile"
            element={
              <Protected>
                <Profile />
              </Protected>
            }
          />
          <Route
            path="/notifications"
            element={
              <Protected>
                <Notifications />
              </Protected>
            }
          />
          <Route
            path="/bookings"
            element={
              <Protected>
                <Bookings />
              </Protected>
            }
          />
          <Route
            path="/booking/:id"
            element={
              <Protected>
                <BookingDetails />
              </Protected>
            }
          />
          <Route
            path="/finance"
            element={
              <Protected>
                <Finance />
              </Protected>
            }
          />
          <Route
            path="/complaints"
            element={
              <Protected>
                <Complaints />
              </Protected>
            }
          />
          <Route
            path="/reviews"
            element={
              <Protected>
                {isCustomer ? <Navigate to="/unauthorized" /> : <Reviews />}
              </Protected>
            }
          />
          <Route
            path="/services"
            element={
              isCustomer ? <Services /> : <Navigate to="/unauthorized" />
            }
          />
          <Route
            path="/service/:id"
            element={
              isCustomer ? <ServiceDetails /> : <Navigate to="/unauthorized" />
            }
          />
          <Route
            path="/provider/:id"
            element={
              isCustomer ? <ProviderDetails /> : <Navigate to="/unauthorized" />
            }
          />
          <Route
            path="/saved"
            element={
              <Protected role="Customer">
                <Services saved />
              </Protected>
            }
          />
          <Route
            path="/addresses"
            element={
              <Protected role="Customer">
                <Addresses />
              </Protected>
            }
          />
          <Route
            path="/book/:id"
            element={
              <Protected role="Customer">
                <Book />
              </Protected>
            }
          />
          <Route
            path="/pay/:id"
            element={
              <Protected role="Customer">
                <Checkout />
              </Protected>
            }
          />
          <Route
            path="/payment-result/:id"
            element={
              <Protected role="Customer">
                <PaymentResult />
              </Protected>
            }
          />
          <Route
            path="/offers"
            element={
              <Protected role="Provider">
                <Offers />
              </Protected>
            }
          />
          <Route
            path="/slots"
            element={
              <Protected role="Provider">
                <Availability />
              </Protected>
            }
          />
          <Route
            path="/catalog"
            element={
              <Protected role="Admin">
                <Catalog />
              </Protected>
            }
          />
          <Route
            path="/users"
            element={
              <Protected role="Admin">
                <Users />
              </Protected>
            }
          />
          <Route
            path="/unauthorized"
            element={
              <>
                <h2>Access denied</h2>
                <p>This page belongs to another role.</p>
                <Link to="/">Return home</Link>
              </>
            }
          />
          <Route
            path="*"
            element={
              <>
                <h2>404 · Page not found</h2>
                <Link to="/">Return home</Link>
              </>
            }
          />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

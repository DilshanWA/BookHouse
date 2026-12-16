import { Navigate, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import Navbar from './components/Navbar'
import { AuthProvider } from './context/AuthProvider'
import { useAuth } from './context/useAuth'
import { RentalCartProvider } from './context/RentalCartProvider'
import BookCatalog from './pages/BookCatalog'
import BookDetails from './pages/BookDetails'
import Checkout from './pages/Checkout'
import CoverDashboard from './pages/CoverDashboard'
import Home from './pages/Home'
import Login from './pages/Login'
import RentalCart from './pages/RentalCart'
import RentalOrders from './pages/RentalOrders'
import Signup from './pages/Signup'

function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth()
  if (isLoading) return null
  return user ? <Navigate to="/" replace /> : children
}

function AuthenticatedRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth()
  if (isLoading) return null
  return user ? children : <Navigate to="/login" replace />
}

function AppContent() {
  return (
    <RentalCartProvider>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/books" element={<BookCatalog />} />
          <Route path="/books/:bookId" element={<BookDetails />} />
          <Route path="/cart" element={<RentalCart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/rentals" element={<RentalOrders />} />
          <Route path="/dashboard/covers" element={<AuthenticatedRoute><CoverDashboard /></AuthenticatedRoute>} />
          <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
          <Route path="/signup" element={<PublicOnlyRoute><Signup /></PublicOnlyRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </RentalCartProvider>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App

import { Link, NavLink } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/useAuth'
import { useRentalCart } from '../context/useRentalCart'
import { ShoppingCart } from 'lucide-react';

function Navbar() {
  const { itemCount } = useRentalCart()
  const { user, isLoading, logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-[13px] transition-colors hover:text-green ${isActive ? 'font-bold text-green' : 'text-[#626359]'}`

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await logout()
    } catch (error) {
      console.error('Unable to log out:', error)
      window.alert(error instanceof Error ? error.message : 'Unable to log out. Please try again.')
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <header className="relative z-10 border-b border-line bg-paper/95">
      <nav
        className="mx-auto flex min-h-[82px] w-[min(1120px,calc(100%-64px))] items-center justify-between gap-8 max-[700px]:min-h-[72px] max-[700px]:w-[min(100%-36px,540px)] max-[700px]:flex-wrap max-[700px]:gap-[14px] max-[700px]:py-[13px]"
        aria-label="Main navigation"
      >
        <Link className="inline-flex items-center gap-[10px] text-[19px] font-bold tracking-[-0.8px] max-[700px]:text-[17px]" to="/" aria-label="BookHouse home">
          <span className="grid size-[34px] w-[31px] place-items-center rounded-[3px_7px_7px_3px] bg-green font-display text-[21px] font-medium text-white" aria-hidden="true">
            B
          </span>
          <span>bookhouse</span>
        </Link>

        <div className="flex items-center gap-8 max-[700px]:order-3 max-[700px]:w-full max-[700px]:justify-center max-[700px]:gap-5">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/books" className={navClass}>
            Browse
          </NavLink>
          <NavLink to="/rentals" className={navClass}>
            My rentals
          </NavLink>
          {user && (
            <NavLink to="/dashboard/covers" className={navClass}>
              Covers
            </NavLink>
          )}
        </div>

        <div className="flex items-center gap-[23px] max-[700px]:gap-[15px]">
          <NavLink
            to="/cart"
            className={({ isActive }) =>
              `inline-flex min-h-10 items-center gap-1.5 rounded px-2 text-[13px] font-semibold transition-colors hover:bg-[#eef3ec] ${isActive ? 'text-green' : 'text-[#626359]'}`
            }
            aria-label={`Rental cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
          >
            <ShoppingCart className="size-4" />
            <span className="grid min-w-5 place-items-center rounded-full bg-[#e8eee7] px-1.5 py-0.5 text-[10px] text-green">{itemCount}</span>
          </NavLink>
          {!isLoading && (user ? (
            <button
              className="inline-flex size-10 items-center justify-center rounded-full border border-line text-green transition-colors hover:bg-[#eef3ec] disabled:cursor-wait disabled:opacity-60"
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              aria-label={`Log out ${user.name}`}
              title={`Log out ${user.name}`}
            >
              <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20a7 7 0 0 1 14 0" />
              </svg>
            </button>
          ) : (
            <>
              <Link className="text-[13px] text-[#626359] transition-colors hover:text-green" to="/login">
                Log in
              </Link>
              <Link className="inline-flex min-h-10 items-center justify-center rounded bg-green px-[17px] text-[13px] font-semibold text-white transition-colors hover:bg-[#203a2c]" to="/signup">
                Sign up
              </Link>
            </>
          ))}
        </div>
      </nav>
    </header>
  )
}

export default Navbar

import axios from 'axios'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { getCurrentUser, logoutUser } from '../../actions/user.action'
import { AuthContext } from './authContext'
import type { AuthUser } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    getCurrentUser()
      .then((response) => {
        if (isMounted) setUser(response.data)
      })
      .catch((error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status !== 401) {
          console.error('Unable to restore the current user:', error)
        }
        if (isMounted) setUser(null)
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  const authenticate = useCallback((authenticatedUser: AuthUser) => {
    setUser(authenticatedUser)
  }, [])

  const logout = useCallback(async () => {
    await logoutUser()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isLoading, authenticate, logout }),
    [user, isLoading, authenticate, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

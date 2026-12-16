import { createContext } from 'react'

export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  authenticate: (user: AuthUser) => void
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

import { createContext, useContext, useEffect } from 'react'
import { useUser, useAuth, useClerk } from '@clerk/clerk-react'
import { apiFetch } from '../lib/api'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const { user, isLoaded } = useUser()
  const { isSignedIn } = useAuth()
  const { signOut } = useClerk()

  // Sync user to Supabase on every sign-in
  useEffect(() => {
    if (isSignedIn && isLoaded) {
      apiFetch('/me').catch(() => {})
    }
  }, [isSignedIn, isLoaded])

  const logout = () => signOut()

  return (
    <AppContext.Provider value={{
      isAuthenticated: !!isSignedIn,
      isLoaded,
      user: user ? {
        name: user.fullName,
        email: user.primaryEmailAddress?.emailAddress,
        avatar: user.imageUrl,
      } : null,
      logout,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

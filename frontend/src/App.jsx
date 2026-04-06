import { useEffect } from 'react'
import { useAuth } from './context/AuthContext.jsx'
import { useBranch } from './context/BranchContext.jsx'
import { useQuery } from '@tanstack/react-query'
import { api } from './api/client.js'
import LoginPage from './pages/LoginPage.jsx'
import BranchPage from './pages/BranchPage.jsx'
import POSPage from './pages/POSPage.jsx'

export default function App() {
  const { currentUser } = useAuth()
  const { currentBranch } = useBranch()

  // Apply theme CSS variables from server on login
  const { data: theme } = useQuery({
    queryKey: ['theme'],
    queryFn: api.fetchTheme,
    enabled: !!currentUser,
    staleTime: Infinity,
  })

  useEffect(() => {
    if (!theme) return
    const root = document.documentElement
    if (theme.primaryColor)     root.style.setProperty('--ember',      theme.primaryColor)
    if (theme.backgroundColor)  root.style.setProperty('--bg-primary', theme.backgroundColor)
  }, [theme])

  if (!currentUser)  return <LoginPage />
  if (!currentBranch) return <BranchPage />
  return <POSPage />
}

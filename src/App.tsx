import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Center, Loader, Stack, Text } from '@mantine/core'
import { useWeddingStore } from './store/useWeddingStore'
import { supabase, isSupabaseConfigured } from './lib/supabase'
import { checkUserHasWorkspace } from './lib/authService'
import AppShell from './components/layout/AppShell'
import LoginPage from './pages/LoginPage'
import OnboardingPage from './pages/OnboardingPage'
import DashboardPage from './pages/DashboardPage'
import BudgetPage from './pages/BudgetPage'
import TasksPage from './pages/TasksPage'
import GuestsPage from './pages/GuestsPage'
import VendorsPage from './pages/VendorsPage'
import MessagesPage from './pages/MessagesPage'
import TimelinePage from './pages/TimelinePage'
import ApprovalsPage from './pages/ApprovalsPage'
import SettingsPage from './pages/SettingsPage'
import EventsPage from './pages/EventsPage'
import ShagunPage from './pages/ShagunPage'
import GameDayPage from './pages/GameDayPage'
import PlannerDashboard from './pages/PlannerDashboard'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, onboardingComplete } = useWeddingStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (!onboardingComplete) return <Navigate to="/onboarding" replace />
  return <>{children}</>
}

function OnboardingRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, onboardingComplete } = useWeddingStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (onboardingComplete) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

// Loading screen while checking auth
function AuthLoading() {
  return (
    <Center h="100vh" style={{ background: 'linear-gradient(135deg, #FDFAF7 0%, #f5ede4 50%, #ede0d4 100%)' }}>
      <Stack align="center" gap="md">
        <Loader color="#C9956C" size="lg" type="dots" />
        <Text c="dimmed" size="sm">Loading your workspace...</Text>
      </Stack>
    </Center>
  )
}

export default function App() {
  const [authChecked, setAuthChecked] = useState(false)
  const { setCurrentUser, completeOnboarding, logout } = useWeddingStore()

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      // No Supabase — rely on zustand persisted state
      setAuthChecked(true)
      return
    }

    // Check for existing Supabase session on app load
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          // Restore user into store
          setCurrentUser({
            id: session.user.id,
            name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
            email: session.user.email || '',
            role: 'couple',
            status: 'active',
          })

          // Check if they have a workspace in the DB
          const hasWorkspace = await checkUserHasWorkspace(session.user.id)
          if (hasWorkspace) {
            completeOnboarding()
          }
        }
      } catch (err) {
        console.error('Session check failed:', err)
      }
      setAuthChecked(true)
    }

    checkSession()

    // Listen for auth state changes (login/logout from other tabs, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        logout()
      } else if (event === 'SIGNED_IN' && session?.user) {
        setCurrentUser({
          id: session.user.id,
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
          email: session.user.email || '',
          role: 'couple',
          status: 'active',
        })
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  if (!authChecked) {
    return <AuthLoading />
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/planner"
        element={
          <ProtectedRoute>
            <PlannerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/onboarding"
        element={
          <OnboardingRoute>
            <OnboardingPage />
          </OnboardingRoute>
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="budget" element={<BudgetPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="guests" element={<GuestsPage />} />
        <Route path="vendors" element={<VendorsPage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="timeline" element={<TimelinePage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="gameday" element={<GameDayPage />} />
        <Route path="shagun" element={<ShagunPage />} />
        <Route path="approvals" element={<ApprovalsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

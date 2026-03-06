import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useAuth } from '@clerk/clerk-react'
import Layout from './components/layout/Layout'
import AuthPage from './pages/AuthPage'
import SSOCallback from './pages/SSOCallback'
import DashboardPage from './pages/DashboardPage'
import ProjectPage from './pages/ProjectPage'
import TestSuitePage from './pages/TestSuitePage'
import RunResultsPage from './pages/RunResultsPage'

function PrivateRoute({ children }) {
  const { isSignedIn, isLoaded } = useAuth()
  if (!isLoaded) return null
  return isSignedIn ? children : <Navigate to="/auth" replace />
}

export default function App() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/sso-callback" element={<SSOCallback />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="projects/:projectId" element={<ProjectPage />} />
          <Route path="projects/:projectId/suites/:suiteId" element={<TestSuitePage />} />
          <Route path="projects/:projectId/suites/:suiteId/runs/:runId" element={<RunResultsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AnimatePresence>
  )
}

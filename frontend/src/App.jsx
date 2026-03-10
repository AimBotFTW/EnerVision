import { useEffect } from "react"
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom"
import Lenis from "lenis"

import CosmicBackground from "./components/CosmicBackground.jsx"
import ErrorBoundary from "./components/ErrorBoundary.jsx"
import NavBar from "./components/NavBar.jsx"

import LandingPage from "./pages/LandingPage.jsx"
import DashboardPage from "./pages/DashboardPage.jsx"
import LoginPage from "./pages/LoginPage.jsx"
import SignupPage from "./pages/SignupPage.jsx"
import BuildingsPage from "./pages/BuildingsPage.jsx"

import { AuthProvider } from "./context/AuthContext.jsx"
import ProtectedRoute from "./components/ProtectedRoute.jsx"

// Component to handle smooth scrolling and scroll restoration
function AppLayout({ children }) {
  const location = useLocation()

  useEffect(() => {
    // Scroll to top on route change
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    function raf(time) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }

    requestAnimationFrame(raf)

    return () => lenis.destroy()
  }, [])

  return <>{children}</>
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <AppLayout>
            <div className="relative pt-16 text-white text-base">
              <CosmicBackground />
              <NavBar />
              <main className="relative z-10 w-full overflow-hidden">
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />

                  {/* Protected Routes */}
                  <Route path="/buildings" element={
                    <ProtectedRoute>
                      <BuildingsPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/dashboard" element={<Navigate to="/buildings" replace />} />
                  <Route path="/connect-building" element={<Navigate to="/buildings" replace />} />
                  <Route path="/dashboard/:buildingId" element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  } />

                  {/* Catch-all route to redirect unknown paths to landing page instead of blank screen */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>
          </AppLayout>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
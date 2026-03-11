import React, { Suspense, lazy, useState } from 'react'
import { Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, Wrench, Bike as BikeIcon, Disc, LogOut } from 'lucide-react'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import { useAuth } from './lib/useAuth'

const MaintenancePage = lazy(() => import('./pages/MaintenancePage'))
const MaintenanceDetailPage = lazy(() => import('./pages/MaintenanceDetailPage'))
const MaintenanceFormPage = lazy(() => import('./pages/MaintenanceFormPage'))
const BikesPage = lazy(() => import('./pages/BikesPage'))
const BikeFormPage = lazy(() => import('./pages/BikeFormPage'))
const WheelsetsPage = lazy(() => import('./pages/WheelsetsPage'))
const WheelsetFormPage = lazy(() => import('./pages/WheelsetFormPage'))

const PageLoader: React.FC = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
  </div>
)

const App: React.FC = () => {
  const location = useLocation()
  const { signOut } = useAuth()
  const isLogin = location.pathname === '/login'
  const [isDrawerOpen, setDrawerOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      {!isLogin && (
        <>
          <nav className="border-b border-border px-4 sm:px-6 py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="p-2 rounded-md text-text-primary hover:bg-surface transition-colors"
                  aria-label="Open menu"
                >
                  <Menu size={24} />
                </button>
                <span className="font-semibold text-text-primary">
                  Bike Maintenance
                </span>
              </div>
            </div>
          </nav>

          {isDrawerOpen && (
            <>
              <div
                className="fixed inset-0 bg-black/40 z-40"
                onClick={() => setDrawerOpen(false)}
                aria-hidden
              />
              <div className="fixed top-0 left-0 w-full sm:w-64 h-full bg-white z-50 shadow-xl p-6 flex flex-col">
                <div className="flex justify-end mb-6">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="p-2 rounded-md text-text-secondary hover:bg-surface transition-colors"
                    aria-label="Close menu"
                  >
                    <X size={20} />
                  </button>
                </div>
                <h2 className="text-lg font-semibold text-text-primary mb-6">
                  Bike Maintenance
                </h2>
                <nav className="flex flex-col gap-1">
                  <NavLink
                    to="/"
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-md text-sm ${
                        isActive
                          ? 'text-accent font-medium bg-surface'
                          : 'text-text-secondary hover:text-text-primary hover:bg-surface'
                      }`
                    }
                  >
                    <Wrench size={18} />
                    Maintenance Log
                  </NavLink>
                  <NavLink
                    to="/bikes"
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-md text-sm ${
                        isActive
                          ? 'text-accent font-medium bg-surface'
                          : 'text-text-secondary hover:text-text-primary hover:bg-surface'
                      }`
                    }
                  >
                    <BikeIcon size={18} />
                    Bikes
                  </NavLink>
                  <NavLink
                    to="/wheelsets"
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-md text-sm ${
                        isActive
                          ? 'text-accent font-medium bg-surface'
                          : 'text-text-secondary hover:text-text-primary hover:bg-surface'
                      }`
                    }
                  >
                    <Disc size={18} />
                    Wheelsets
                  </NavLink>
                </nav>
                <div className="mt-auto pt-6 border-t border-border">
                  <button
                    type="button"
                    onClick={() => { setDrawerOpen(false); signOut() }}
                    className="flex items-center gap-3 px-3 py-2 rounded-md text-sm w-full text-text-secondary hover:text-danger hover:bg-surface transition-colors"
                  >
                    <LogOut size={18} />
                    Sign out
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}

      <main className="max-w-7xl mx-auto">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MaintenancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/maintenance/new"
              element={
                <ProtectedRoute>
                  <MaintenanceFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/maintenance/:id/edit"
              element={
                <ProtectedRoute>
                  <MaintenanceFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/maintenance/:id"
              element={
                <ProtectedRoute>
                  <MaintenanceDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bikes/new"
              element={
                <ProtectedRoute>
                  <BikeFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bikes/:id/edit"
              element={
                <ProtectedRoute>
                  <BikeFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bikes"
              element={
                <ProtectedRoute>
                  <BikesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wheelsets/new"
              element={
                <ProtectedRoute>
                  <WheelsetFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wheelsets/:id/edit"
              element={
                <ProtectedRoute>
                  <WheelsetFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wheelsets"
              element={
                <ProtectedRoute>
                  <WheelsetsPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
      </main>
    </div>
  )
}

export default App

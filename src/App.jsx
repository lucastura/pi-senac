import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth }       from './context/AuthContext.jsx'
import AppLayout         from './layouts/AppLayout.jsx'
import ProtectedRoute    from './routes/ProtectedRoute.jsx'
import LoginPage         from './pages/Login/LoginPage.jsx'
import DashboardPage     from './pages/Dashboard/DashboardPage.jsx'
import InventoryPage     from './pages/Inventory/InventoryPage.jsx'
import SalesPage         from './pages/Sales/SalesPage.jsx'
import ReportsPage       from './pages/Reports/ReportsPage.jsx'
import UsersPage         from './pages/Users/UsersPage.jsx'
import SettingsPage      from './pages/Settings/SettingsPage.jsx'

export default function App() {
  const { user } = useAuth()

  return (
    <BrowserRouter>
      <Routes>

        {/* Redirect root to login or dashboard */}
        <Route
          path="/"
          element={<Navigate to={user ? '/dashboard' : '/login'} replace />}
        />

        {/* Public route — login */}
        <Route
          path="/login"
          element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />}
        />

        {/* Protected routes — must be logged in */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/sales"     element={<SalesPage />}     />
            <Route path="/reports"   element={<ReportsPage />}   />
            <Route path="/settings"  element={<SettingsPage />}  />

            {/* Admin only */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/users" element={<UsersPage />} />
            </Route>
          </Route>
        </Route>

        {/* Catch-all fallback */}
        <Route
          path="*"
          element={<Navigate to={user ? '/dashboard' : '/login'} replace />}
        />

      </Routes>
    </BrowserRouter>
  )
}
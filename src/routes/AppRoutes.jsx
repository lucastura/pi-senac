import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth }        from '../context/AuthContext'
import AppLayout          from '../layouts/AppLayout'
import ProtectedRoute     from './ProtectedRoute'
import LoginPage          from '../pages/Login/LoginPage'
import DashboardPage      from '../pages/Dashboard/DashboardPage'
import InventoryPage      from '../pages/Inventory/InventoryPage'
import SalesPage          from '../pages/Sales/SalesPage'
import ReportsPage        from '../pages/Reports/ReportsPage'
import UsersPage          from '../pages/Users/UsersPage'
import SettingsPage       from '../pages/Settings/SettingsPage'
import PatientsPage       from '../pages/Patients/PatientsPage'
import DailyReportPage    from '../pages/DailyReport/DailyReportPage'
import NotFoundPage       from '../pages/NotFound/NotFoundPage'

export default function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />

      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard"    element={<DashboardPage />}    />
          <Route path="/inventory"    element={<InventoryPage />}    />
          <Route path="/sales"        element={<SalesPage />}        />
          <Route path="/reports"      element={<ReportsPage />}      />
          <Route path="/patients"     element={<PatientsPage />}     />
          <Route path="/daily-report" element={<DailyReportPage />}  />
          <Route path="/settings"     element={<SettingsPage />}     />

          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/users" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
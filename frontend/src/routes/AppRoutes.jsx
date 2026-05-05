import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth }        from '../context/AuthContext'
import AppLayout          from '../layouts/AppLayout'
import ProtectedRoute     from './ProtectedRoute'
import LoginPage          from '../pages/Login/LoginPage'
import InventoryPage      from '../pages/Inventory/InventoryPage'
import UsersPage          from '../pages/Users/UsersPage'
import SettingsPage       from '../pages/Settings/SettingsPage'
import PatientsPage       from '../pages/Patients/PatientsPage'
import DailyReportPage    from '../pages/DailyReport/DailyReportPage'
import DispensePage       from '../pages/Dispense/DispensePage'
import NotFoundPage       from '../pages/NotFound/NotFoundPage'

export default function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? '/dispense' : '/login'} replace />} />

      <Route
        path="/login"
        element={user ? <Navigate to="/dispense" replace /> : <LoginPage />}
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dispense"     element={<DispensePage />}     />
          <Route path="/inventory"    element={<InventoryPage />}    />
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

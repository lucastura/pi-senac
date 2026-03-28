import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart2,
  Users,
  Settings,
} from 'lucide-react'

// roles: which roles can see this nav item
export const navItems = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
    roles: ['admin', 'doctor', 'staff'],
  },
  {
    label: 'Inventory',
    path: '/inventory',
    icon: Package,
    roles: ['admin', 'staff'],
  },
  {
    label: 'Sales / POS',
    path: '/sales',
    icon: ShoppingCart,
    roles: ['admin', 'staff'],
  },
  {
    label: 'Reports',
    path: '/reports',
    icon: BarChart2,
    roles: ['admin', 'doctor'],
  },
  {
    label: 'Users',
    path: '/users',
    icon: Users,
    roles: ['admin'],
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: Settings,
    roles: ['admin', 'doctor', 'staff'],
  },
]